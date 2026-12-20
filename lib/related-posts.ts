import { isRetiredPostSlug } from "@/lib/retired-posts";
import { normalizePostSlug } from "@/lib/slug";

/**
 * Regions and railway routes used by Continue Exploring.
 * Add new regions and routes here. A town is never inferred to belong to a
 * region: articles match a region only when they share that region tag.
 * Different railway routes never match each other.
 *
 * Towns, lakes, and smaller areas stay destinations. That includes
 * valtellina, chianti, crete-senesi, val-di-chiana, langhe, amalfi-coast,
 * cinque-terre, aeolian-islands, and every lake-* tag.
 */
const REGIONS = new Set([
  "alsace",
  "asturias",
  "beaujolais",
  "brittany",
  "burgundy",
  "cote-d-azur",
  "lavaux",
  "le-marche",
  "loire-valley",
  "normandy",
  "piedmont",
  "pyrenees",
  "ticino",
  "tuscany",
  "umbria",
  "veneto",
  // Not on a published article yet.
  "puglia",
  "galicia",
  "andalusia",
  "emilia-romagna",
]);

const RAILWAY_ROUTES = new Set([
  "bernina",
  "black-forest-railway",
  "cevennes-line",
  "circumetnea",
  "glacier-express",
  "goldenpass",
  "gotthard",
  "nice-menton-railway",
  "train-des-pignes",
  "train-jaune",
  "voralpen-express",
]);

/**
 * Either direction counts. A pair is a sibling match only when the articles
 * do not already share either tag. Sharing lucerne exactly is an exact
 * destination match, not an extra sibling boost.
 */
const SIBLING_DESTINATIONS: readonly (readonly [string, string])[] = [
  ["lucerne", "lake-lucerne"],
  ["como", "lake-como"],
  ["geneva", "lake-geneva"],
  ["amalfi", "amalfi-coast"],
];

/** Country and theme categories are not place matches, even if they appear in `places`. */
const NON_PLACE_TAGS = new Set([
  "italy",
  "france",
  "switzerland",
  "spain",
  "culture",
  "scenicroutes",
]);

const COUNTRY_TAGS = new Set(["italy", "france", "switzerland", "spain"]);
const THEME_TAGS = new Set(["culture", "scenicroutes"]);

/** Duplicate of the Porto Ercole article; never recommend it. */
const EXCLUDED_SLUG = "porto-ercole-weekend-getaway-beaches-forts-from-rome-by-train-1";

const CONTINUE_EXPLORING_MAX = 6;
const CONTINUE_EXPLORING_MIN_MATCHES = 3;
const CONTINUE_EXPLORING_MIN_INBOUND = 3;

export type RelatedPostSource = {
  slug: string;
  places?: readonly string[] | null;
  categories?: readonly string[] | null;
  published_at?: string | null;
};

type PickKind = "primary" | "theme" | "country" | "inbound";

type ContinuePick<T> = {
  post: T;
  slug: string;
  kind: PickKind;
};

function placeList(post: RelatedPostSource): string[] {
  if (!post.places) return [];
  const seen = new Set<string>();
  for (const value of post.places) {
    if (typeof value !== "string") continue;
    const slug = value.trim().toLowerCase();
    if (!slug || NON_PLACE_TAGS.has(slug)) continue;
    seen.add(slug);
  }
  return [...seen];
}

/** A post is published when `published_at` is a real date that is today or earlier. */
function isPublished(value: string | null | undefined, now: Date): boolean {
  if (typeof value !== "string") return false;
  const raw = value.trim();
  if (!raw) return false;
  const day = raw.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return day <= calendarDay(now);
  }
  const time = new Date(raw).getTime();
  return !Number.isNaN(time) && time <= now.getTime();
}

function calendarDay(now: Date): string {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function publishedTime(value: string | null | undefined): number {
  if (!value) return Number.NEGATIVE_INFINITY;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
}

/** Destinations are every place tag that is not a region and not a route. */
function splitPlaces(places: readonly string[]): {
  destinations: string[];
  routes: string[];
  regions: string[];
} {
  const destinations: string[] = [];
  const routes: string[] = [];
  const regions: string[] = [];
  for (const place of places) {
    if (RAILWAY_ROUTES.has(place)) routes.push(place);
    else if (REGIONS.has(place)) regions.push(place);
    else destinations.push(place);
  }
  return { destinations, routes, regions };
}

function sharedCount(left: readonly string[], right: ReadonlySet<string>): number {
  let count = 0;
  for (const tag of left) if (right.has(tag)) count += 1;
  return count;
}

/** 1 when any sibling pair crosses, otherwise 0. Exact overlap of that pair is not a sibling. */
function siblingScore(current: ReadonlySet<string>, candidate: ReadonlySet<string>): number {
  for (const [a, b] of SIBLING_DESTINATIONS) {
    if ((current.has(a) && candidate.has(a)) || (current.has(b) && candidate.has(b))) continue;
    if ((current.has(a) && candidate.has(b)) || (current.has(b) && candidate.has(a))) return 1;
  }
  return 0;
}

/**
 * Ranked published posts for Continue Exploring.
 *
 * A candidate qualifies when it shares at least one exact destination, the
 * same named railway route, a sibling destination, or a geographical region.
 * Sharing a route is enough on its own. A shared region is enough when the
 * towns differ. Different routes never match each other, and unrelated posts
 * are not added to fill the three slots.
 *
 * Rank: count of shared exact destinations, then shared railway routes, then
 * a sibling destination (0 or 1), then shared regions, then newer
 * `published_at`, then slug A–Z. The current slug, unpublished or future
 * posts, and the duplicate Porto Ercole slug are left out. Country and theme
 * tags are not places.
 */
export function selectRelatedPosts<T extends RelatedPostSource>(
  current: RelatedPostSource,
  posts: readonly T[],
  limit = 3,
  now = new Date()
): T[] {
  const max = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 3;
  if (max === 0) return [];

  const currentSlug = normalizePostSlug(current.slug);
  const excludedSlug = normalizePostSlug(EXCLUDED_SLUG);
  const currentPlaces = placeList(current);
  if (currentPlaces.length === 0) return [];

  const currentTiers = splitPlaces(currentPlaces);
  const currentSet = new Set(currentPlaces);

  const ranked: {
    post: T;
    slug: string;
    exact: number;
    routes: number;
    sibling: number;
    regions: number;
    published: number;
  }[] = [];

  for (const post of posts) {
    const slug = normalizePostSlug(post.slug);
    if (!slug || slug === currentSlug || slug === excludedSlug) continue;
    if (isRetiredPostSlug(slug)) continue;
    if (!isPublished(post.published_at, now)) continue;

    const candidatePlaces = placeList(post);
    const candidateSet = new Set(candidatePlaces);
    const exact = sharedCount(currentTiers.destinations, candidateSet);
    const routes = sharedCount(currentTiers.routes, candidateSet);
    const regions = sharedCount(currentTiers.regions, candidateSet);
    const sibling = siblingScore(currentSet, candidateSet);
    if (exact === 0 && routes === 0 && sibling === 0 && regions === 0) continue;

    ranked.push({
      post,
      slug,
      exact,
      routes,
      sibling,
      regions,
      published: publishedTime(post.published_at),
    });
  }

  ranked.sort((a, b) => {
    if (b.exact !== a.exact) return b.exact - a.exact;
    if (b.routes !== a.routes) return b.routes - a.routes;
    if (b.sibling !== a.sibling) return b.sibling - a.sibling;
    if (b.regions !== a.regions) return b.regions - a.regions;
    if (b.published !== a.published) return b.published - a.published;
    if (a.slug < b.slug) return -1;
    if (a.slug > b.slug) return 1;
    return 0;
  });

  return ranked.slice(0, max).map((entry) => entry.post);
}

function categoryList(post: RelatedPostSource): string[] {
  if (!post.categories) return [];
  const seen = new Set<string>();
  for (const value of post.categories) {
    if (typeof value !== "string") continue;
    const slug = value.trim().toLowerCase();
    if (!slug) continue;
    seen.add(slug);
  }
  return [...seen];
}

function tagsOf(values: readonly string[], allowed: ReadonlySet<string>): string[] {
  return values.filter((value) => allowed.has(value));
}

function isEligibleCandidate(
  post: RelatedPostSource,
  currentSlug: string,
  excludedSlug: string,
  now: Date
): string | null {
  const slug = normalizePostSlug(post.slug);
  if (!slug || slug === currentSlug || slug === excludedSlug) return null;
  if (isRetiredPostSlug(slug)) return null;
  if (!isPublished(post.published_at, now)) return null;
  return slug;
}

function fallbackRank<T extends RelatedPostSource>(
  current: RelatedPostSource,
  posts: readonly T[],
  already: ReadonlySet<string>,
  mode: "theme" | "country",
  now: Date
): T[] {
  const currentSlug = normalizePostSlug(current.slug);
  const excludedSlug = normalizePostSlug(EXCLUDED_SLUG);
  const currentCategories = categoryList(current);
  const currentCountries = tagsOf(currentCategories, COUNTRY_TAGS);
  const currentThemes = new Set(tagsOf(currentCategories, THEME_TAGS));
  if (currentCountries.length === 0) return [];

  const countrySet = new Set(currentCountries);
  const ranked: { post: T; slug: string; themes: number; published: number }[] = [];

  for (const post of posts) {
    const slug = isEligibleCandidate(post, currentSlug, excludedSlug, now);
    if (!slug || already.has(slug)) continue;

    const candidateCategories = categoryList(post);
    const sharedCountry = tagsOf(candidateCategories, COUNTRY_TAGS).some((tag) =>
      countrySet.has(tag)
    );
    if (!sharedCountry) continue;

    const themes = sharedCount(tagsOf(candidateCategories, THEME_TAGS), currentThemes);
    if (mode === "theme" && themes === 0) continue;

    ranked.push({
      post,
      slug,
      themes,
      published: publishedTime(post.published_at),
    });
  }

  ranked.sort((a, b) => {
    if (mode === "theme" && b.themes !== a.themes) return b.themes - a.themes;
    if (b.published !== a.published) return b.published - a.published;
    if (a.slug < b.slug) return -1;
    if (a.slug > b.slug) return 1;
    return 0;
  });

  return ranked.map((entry) => entry.post);
}

function baseContinuePicks<T extends RelatedPostSource>(
  current: RelatedPostSource,
  posts: readonly T[],
  now: Date
): ContinuePick<T>[] {
  const picks: ContinuePick<T>[] = [];
  const seen = new Set<string>();

  for (const post of selectRelatedPosts(current, posts, CONTINUE_EXPLORING_MAX, now)) {
    const slug = normalizePostSlug(post.slug);
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    picks.push({ post, slug, kind: "primary" });
  }

  if (picks.length < CONTINUE_EXPLORING_MIN_MATCHES) {
    for (const post of fallbackRank(current, posts, seen, "theme", now)) {
      if (picks.length >= CONTINUE_EXPLORING_MAX) break;
      const slug = normalizePostSlug(post.slug);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      picks.push({ post, slug, kind: "theme" });
    }
  }

  if (picks.length < CONTINUE_EXPLORING_MIN_MATCHES) {
    for (const post of fallbackRank(current, posts, seen, "country", now)) {
      if (picks.length >= CONTINUE_EXPLORING_MAX) break;
      const slug = normalizePostSlug(post.slug);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      picks.push({ post, slug, kind: "country" });
    }
  }

  return picks;
}

function kindWeight(kind: PickKind): number {
  if (kind === "inbound") return 0;
  if (kind === "country") return 1;
  if (kind === "theme") return 2;
  return 3;
}

function inboundCounts<T>(
  graph: Map<string, ContinuePick<T>[]>
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const slug of graph.keys()) counts.set(slug, 0);
  for (const picks of graph.values()) {
    for (const pick of picks) {
      counts.set(pick.slug, (counts.get(pick.slug) ?? 0) + 1);
    }
  }
  return counts;
}

function hostCandidates<T extends RelatedPostSource>(
  underlinked: T,
  posts: readonly T[],
  now: Date
): T[] {
  const seen = new Set<string>();
  const hosts: T[] = [];
  const add = (post: T) => {
    const slug = normalizePostSlug(post.slug);
    if (!slug || seen.has(slug)) return;
    seen.add(slug);
    hosts.push(post);
  };

  for (const post of selectRelatedPosts(underlinked, posts, posts.length, now)) add(post);
  for (const post of fallbackRank(underlinked, posts, seen, "theme", now)) add(post);
  for (const post of fallbackRank(underlinked, posts, seen, "country", now)) add(post);
  return hosts;
}

function tryAddInbound<T extends RelatedPostSource>(
  hostPicks: ContinuePick<T>[],
  underlinked: T,
  underSlug: string,
  inbound: Map<string, number>
): boolean {
  if (hostPicks.some((pick) => pick.slug === underSlug)) return false;

  if (hostPicks.length < CONTINUE_EXPLORING_MAX) {
    hostPicks.push({ post: underlinked, slug: underSlug, kind: "inbound" });
    inbound.set(underSlug, (inbound.get(underSlug) ?? 0) + 1);
    return true;
  }

  let replaceAt = -1;
  for (let i = hostPicks.length - 1; i >= 0; i -= 1) {
    const candidate = hostPicks[i];
    const candidateInbound = inbound.get(candidate.slug) ?? 0;
    if (candidateInbound <= CONTINUE_EXPLORING_MIN_INBOUND) continue;
    if (replaceAt === -1) {
      replaceAt = i;
      continue;
    }
    const current = hostPicks[replaceAt];
    const candidateWeight = kindWeight(candidate.kind);
    const currentWeight = kindWeight(current.kind);
    if (candidateWeight < currentWeight) {
      replaceAt = i;
      continue;
    }
    if (candidateWeight === currentWeight && i > replaceAt) replaceAt = i;
  }

  if (replaceAt === -1) return false;

  const displaced = hostPicks[replaceAt];
  hostPicks[replaceAt] = { post: underlinked, slug: underSlug, kind: "inbound" };
  inbound.set(displaced.slug, (inbound.get(displaced.slug) ?? 1) - 1);
  inbound.set(underSlug, (inbound.get(underSlug) ?? 0) + 1);
  return true;
}

function eligiblePosts<T extends RelatedPostSource>(
  posts: readonly T[],
  now: Date
): T[] {
  const excludedSlug = normalizePostSlug(EXCLUDED_SLUG);
  const eligible: T[] = [];
  const seen = new Set<string>();

  for (const post of posts) {
    const slug = normalizePostSlug(post.slug);
    if (!slug || seen.has(slug) || slug === excludedSlug || isRetiredPostSlug(slug)) continue;
    if (!isPublished(post.published_at, now)) continue;
    seen.add(slug);
    eligible.push(post);
  }

  return eligible;
}

function listingCacheKey(posts: readonly RelatedPostSource[], now: Date): string {
  return `${calendarDay(now)}::${posts
    .map((post) =>
      [
        normalizePostSlug(post.slug),
        post.published_at ?? "",
        (post.places ?? []).join(","),
        (post.categories ?? []).join(","),
      ].join("|")
    )
    .join(";")}`;
}

let continueExploringCache:
  | {
      key: string;
      graph: Map<string, RelatedPostSource[]>;
    }
  | undefined;

function buildContinueExploringGraph<T extends RelatedPostSource>(
  posts: readonly T[],
  now: Date
): { eligible: T[]; graph: Map<string, ContinuePick<T>[]>; inbound: Map<string, number> } {
  const eligible = eligiblePosts(posts, now);
  const graph = new Map<string, ContinuePick<T>[]>();
  for (const post of eligible) {
    graph.set(normalizePostSlug(post.slug), baseContinuePicks(post, eligible, now));
  }

  const inbound = inboundCounts(graph);
  let progressed = true;
  let rounds = 0;
  while (progressed && rounds < eligible.length * CONTINUE_EXPLORING_MIN_INBOUND) {
    progressed = false;
    rounds += 1;
    const underlinked = eligible
      .map((post) => ({ post, slug: normalizePostSlug(post.slug) }))
      .filter((entry) => (inbound.get(entry.slug) ?? 0) < CONTINUE_EXPLORING_MIN_INBOUND)
      .sort((a, b) => {
        const inboundDelta = (inbound.get(a.slug) ?? 0) - (inbound.get(b.slug) ?? 0);
        if (inboundDelta !== 0) return inboundDelta;
        if (a.slug < b.slug) return -1;
        if (a.slug > b.slug) return 1;
        return 0;
      });

    for (const entry of underlinked) {
      if ((inbound.get(entry.slug) ?? 0) >= CONTINUE_EXPLORING_MIN_INBOUND) continue;
      for (const host of hostCandidates(entry.post, eligible, now)) {
        if ((inbound.get(entry.slug) ?? 0) >= CONTINUE_EXPLORING_MIN_INBOUND) break;
        const hostSlug = normalizePostSlug(host.slug);
        if (!hostSlug || hostSlug === entry.slug) continue;
        const hostPicks = graph.get(hostSlug);
        if (!hostPicks) continue;
        if (tryAddInbound(hostPicks, entry.post, entry.slug, inbound)) progressed = true;
      }
    }
  }

  return { eligible, graph, inbound };
}

/**
 * Continue Exploring for one article, computed from the cached listing.
 *
 * Primary matches keep the existing relevance ranking, up to 6. If that
 * yields fewer than 3, fill with the same country plus a shared theme, then
 * the same country. After every article has a list, posts with fewer than 3
 * inbound links are added to their most relevant hosts, without dropping
 * another post below 3 inbound links when a replacement is required.
 */
export function selectContinueExploring<T extends RelatedPostSource>(
  current: RelatedPostSource,
  posts: readonly T[],
  now = new Date()
): T[] {
  const currentSlug = normalizePostSlug(current.slug);
  if (!currentSlug || isRetiredPostSlug(currentSlug)) return [];

  const listing = [...posts];
  if (!listing.some((post) => normalizePostSlug(post.slug) === currentSlug)) {
    listing.push(current as T);
  }

  const key = listingCacheKey(listing, now);
  if (!continueExploringCache || continueExploringCache.key !== key) {
    const { graph } = buildContinueExploringGraph(listing, now);
    const resolved = new Map<string, RelatedPostSource[]>();
    for (const [slug, picks] of graph) {
      resolved.set(
        slug,
        picks.map((pick) => pick.post)
      );
    }
    continueExploringCache = { key, graph: resolved };
  }

  return (continueExploringCache.graph.get(currentSlug) ?? []) as T[];
}

/** Inbound Continue Exploring counts for the eligible cached listing. */
export function countContinueExploringInbound<T extends RelatedPostSource>(
  posts: readonly T[],
  now = new Date()
): { slug: string; inbound: number }[] {
  const { eligible, inbound } = buildContinueExploringGraph(posts, now);
  return eligible.map((post) => {
    const slug = normalizePostSlug(post.slug);
    return { slug, inbound: inbound.get(slug) ?? 0 };
  });
}
