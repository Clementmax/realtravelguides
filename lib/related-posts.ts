import { isMergedPostSlug } from "@/lib/merged-posts";
import { isRetiredPostSlug } from "@/lib/retired-posts";
import { normalizePostSlug } from "@/lib/slug";

/**
 * Regions and railway routes used by Continue Exploring.
 * Towns match a region through PLACE_TO_REGION. A shared named railway
 * route is enough on its own. Different railway routes never match each other.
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
 * Place tag to region. Built from tags on published posts.
 * Railway routes stay unmapped here and match as routes.
 * Extra-country cities stay unmapped: they sit outside Italy, France,
 * Switzerland, and Spain, and those countries have no regional article cluster.
 */
export const PLACE_TO_REGION: Readonly<Record<string, string>> = {
  // Existing region tags map to themselves.
  alsace: "alsace",
  asturias: "asturias",
  beaujolais: "beaujolais",
  brittany: "brittany",
  burgundy: "burgundy",
  "cote-d-azur": "cote-d-azur",
  lavaux: "lavaux",
  "le-marche": "le-marche",
  "loire-valley": "loire",
  normandy: "normandy",
  piedmont: "piedmont",
  pyrenees: "pyrenees",
  ticino: "ticino",
  tuscany: "tuscany",
  umbria: "umbria",
  veneto: "veneto",

  // Puglia & Basilicata
  bari: "puglia-basilicata",
  matera: "puglia-basilicata",
  lecce: "puglia-basilicata",
  alberobello: "puglia-basilicata",
  "polignano-a-mare": "puglia-basilicata",

  // Adriatic / Romagna, including the Marche coast towns named by the user
  "san-marino": "adriatic-romagna",
  rimini: "adriatic-romagna",
  ravenna: "adriatic-romagna",
  pesaro: "adriatic-romagna",
  ancona: "adriatic-romagna",
  cesenatico: "adriatic-romagna",
  comacchio: "adriatic-romagna",

  // Andalusia
  cadiz: "andalusia",
  jerez: "andalusia",
  tarifa: "andalusia",
  cordoba: "andalusia",
  granada: "andalusia",
  seville: "andalusia",
  "el-puerto-de-santa-maria": "andalusia",
  valdevaqueros: "andalusia",

  // Loire
  tours: "loire",
  orleans: "loire",
  amboise: "loire",
  blois: "loire",
  chenonceau: "loire",
  chinon: "loire",

  // Ticino
  lugano: "ticino",
  locarno: "ticino",
  bellinzona: "ticino",

  // Tuscany
  florence: "tuscany",
  pisa: "tuscany",
  lucca: "tuscany",
  siena: "tuscany",
  arezzo: "tuscany",
  cortona: "tuscany",
  "castiglion-fiorentino": "tuscany",
  prato: "tuscany",
  pistoia: "tuscany",
  chianti: "tuscany",
  "crete-senesi": "tuscany",
  "val-di-chiana": "tuscany",
  montalcino: "tuscany",
  montepulciano: "tuscany",
  pienza: "tuscany",
  "san-miniato": "tuscany",
  "porto-ercole": "tuscany",
  elba: "tuscany",

  // Umbria
  gubbio: "umbria",
  orvieto: "umbria",
  perugia: "umbria",
  assisi: "umbria",
  spoleto: "umbria",
  "lake-trasimeno": "umbria",

  // Veneto
  venice: "veneto",
  padua: "veneto",
  verona: "veneto",
  vicenza: "veneto",
  treviso: "veneto",
  "bassano-del-grappa": "veneto",
  burano: "veneto",
  murano: "veneto",
  torcello: "veneto",

  // Piedmont, including Lake Maggiore towns on the Piedmont shore
  turin: "piedmont",
  alba: "piedmont",
  asti: "piedmont",
  barolo: "piedmont",
  langhe: "piedmont",
  "lake-maggiore": "piedmont",
  stresa: "piedmont",
  "borromean-islands": "piedmont",
  "isola-bella": "piedmont",
  "isola-dei-pescatori": "piedmont",
  "isola-madre": "piedmont",

  // Lombardy
  milan: "lombardy",
  bergamo: "lombardy",
  como: "lombardy",
  "lake-como": "lombardy",
  varenna: "lombardy",
  pavia: "lombardy",
  vigevano: "lombardy",
  monza: "lombardy",
  valtellina: "lombardy",
  tirano: "lombardy",

  // Liguria
  genoa: "liguria",
  "cinque-terre": "liguria",
  corniglia: "liguria",
  manarola: "liguria",
  monterosso: "liguria",
  riomaggiore: "liguria",
  vernazza: "liguria",
  levanto: "liguria",
  "la-spezia": "liguria",
  portofino: "liguria",
  "santa-margherita-ligure": "liguria",

  // Inland Emilia
  bologna: "emilia",
  parma: "emilia",

  // Campania
  naples: "campania",
  sorrento: "campania",
  amalfi: "campania",
  "amalfi-coast": "campania",
  positano: "campania",
  ravello: "campania",
  cetara: "campania",
  maiori: "campania",
  minori: "campania",
  "vietri-sul-mare": "campania",
  agerola: "campania",
  "massa-lubrense": "campania",
  meta: "campania",
  nerano: "campania",
  seiano: "campania",
  "punta-campanella": "campania",
  erchie: "campania",
  capri: "campania",
  ischia: "campania",
  procida: "campania",
  pompeii: "campania",
  herculaneum: "campania",
  oplontis: "campania",
  stabiae: "campania",
  caserta: "campania",
  salerno: "campania",
  paestum: "campania",
  pozzuoli: "campania",
  baiae: "campania",
  cumae: "campania",

  // Lazio
  rome: "lazio",
  "ostia-antica": "lazio",
  tivoli: "lazio",
  frascati: "lazio",
  "castel-gandolfo": "lazio",
  "lake-albano": "lazio",
  "lake-bracciano": "lazio",
  viterbo: "lazio",
  gaeta: "lazio",

  // Sicily
  palermo: "sicily",
  monreale: "sicily",
  cefalu: "sicily",
  catania: "sicily",
  etna: "sicily",
  bronte: "sicily",
  randazzo: "sicily",
  trapani: "sicily",
  erice: "sicily",
  syracuse: "sicily",
  "san-vito-lo-capo": "sicily",
  zingaro: "sicily",
  "aeolian-islands": "sicily",
  alicudi: "sicily",
  filicudi: "sicily",
  lipari: "sicily",
  milazzo: "sicily",
  panarea: "sicily",
  salina: "sicily",
  stromboli: "sicily",
  vulcano: "sicily",

  // South Tyrol
  bolzano: "south-tyrol",
  merano: "south-tyrol",
  bressanone: "south-tyrol",

  // Inland Marche
  urbino: "le-marche",

  // Alsace
  colmar: "alsace",
  eguisheim: "alsace",
  ribeauville: "alsace",
  riquewihr: "alsace",
  strasbourg: "alsace",

  // Burgundy
  beaune: "burgundy",
  macon: "burgundy",

  // Brittany
  brest: "brittany",
  morlaix: "brittany",
  "saint-brieuc": "brittany",

  // Normandy
  bayeux: "normandy",
  caen: "normandy",
  honfleur: "normandy",
  rouen: "normandy",
  "mont-saint-michel": "normandy",
  giverny: "normandy",

  // Côte d'Azur
  nice: "cote-d-azur",
  menton: "cote-d-azur",
  monaco: "cote-d-azur",
  "villefranche-sur-mer": "cote-d-azur",

  // Provence
  "aix-en-provence": "provence",
  arles: "provence",
  avignon: "provence",
  marseille: "provence",
  "digne-les-bains": "provence",

  // Occitanie
  nimes: "occitanie",
  "pont-du-gard": "occitanie",
  montpellier: "occitanie",
  toulouse: "occitanie",

  // Pyrénées towns
  "ax-les-thermes": "pyrenees",
  "latour-de-carol": "pyrenees",
  "villefranche-de-conflent": "pyrenees",

  // Île-de-France
  paris: "ile-de-france",
  versailles: "ile-de-france",
  fontainebleau: "ile-de-france",
  chartres: "ile-de-france",

  // Nantes and the Loire-Atlantique coast
  nantes: "loire-atlantique",
  clisson: "loire-atlantique",
  "le-croisic": "loire-atlantique",
  pornic: "loire-atlantique",

  // Lyon
  lyon: "lyon",
  vienne: "lyon",
  perouges: "lyon",

  // Savoie
  annecy: "savoie",
  chambery: "savoie",

  // Bordeaux
  bordeaux: "bordeaux",
  "saint-emilion": "bordeaux",
  arcachon: "bordeaux",
  cognac: "bordeaux",
  libourne: "bordeaux",
  perigueux: "bordeaux",

  lille: "hauts-de-france",
  poitiers: "poitou",
  reims: "champagne",
  "le-puy-en-velay": "auvergne",
  "clermont-ferrand": "auvergne",

  // Switzerland beyond Ticino
  geneva: "lake-geneva",
  "lake-geneva": "lake-geneva",
  lausanne: "lake-geneva",
  montreux: "lake-geneva",
  vevey: "lake-geneva",
  chillon: "lake-geneva",
  lucerne: "lucerne",
  "lake-lucerne": "lucerne",
  pilatus: "lucerne",
  interlaken: "bernese-oberland",
  bern: "bernese-oberland",
  kandersteg: "bernese-oberland",
  oeschinensee: "bernese-oberland",
  zurich: "zurich",
  rapperswil: "zurich",
  basel: "basel",
  "st-gallen": "st-gallen",
  "st-moritz": "graubunden",
  zermatt: "valais",
  "la-chaux-de-fonds": "neuchatel",
  "le-locle": "neuchatel",
  neuchatel: "neuchatel",

  // Spain beyond Andalusia
  barcelona: "catalonia",
  girona: "catalonia",
  montserrat: "catalonia",
  madrid: "madrid",
  toledo: "madrid",
  siguenza: "madrid",
  salamanca: "castile-leon",
  burgos: "castile-leon",
  bilbao: "basque-country",
  "san-sebastian": "basque-country",
  santander: "cantabria",
  oviedo: "asturias",
  "santiago-de-compostela": "galicia",
};

/** Place tags left unmapped, with the reason. */
export const UNMAPPED_PLACES: Readonly<Record<string, string>> = {
  bernina: "Named railway route; matches other posts on the same route.",
  "black-forest-railway": "Named railway route; matches other posts on the same route.",
  "cevennes-line": "Named railway route; matches other posts on the same route.",
  circumetnea: "Named railway route; matches other posts on the same route.",
  "glacier-express": "Named railway route; matches other posts on the same route.",
  goldenpass: "Named railway route; matches other posts on the same route.",
  gotthard: "Named railway route; matches other posts on the same route.",
  "nice-menton-railway": "Named railway route; matches other posts on the same route.",
  "train-des-pignes": "Named railway route; matches other posts on the same route.",
  "train-jaune": "Named railway route; matches other posts on the same route.",
  "voralpen-express": "Named railway route; matches other posts on the same route.",
  aachen: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  amsterdam: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  antwerp: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  brussels: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  cologne: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  hamburg: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  innsbruck: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  konstanz: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  "lake-constance": "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  meersburg: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  munich: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  nuremberg: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  salzburg: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
  vienna: "Outside Italy, France, Switzerland, and Spain; no regional article cluster.",
};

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
/** A post may appear as a theme or country fallback on at most this many lists. */
export const FALLBACK_APPEARANCE_CAP = 3;
/** A post may receive at most this many Continue Exploring links in total. */
export const INBOUND_LINK_CAP = 12;
/** Posts with this many place tags are treated as roundups. */
const ROUNDUP_PLACE_MIN = 6;

type RankContext = {
  inbound?: ReadonlyMap<string, number>;
};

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

function inboundOf(slug: string, inbound?: ReadonlyMap<string, number>): number {
  return inbound?.get(slug) ?? 0;
}

function underInboundCap(slug: string, inbound?: ReadonlyMap<string, number>): boolean {
  return inboundOf(slug, inbound) < INBOUND_LINK_CAP;
}

function isRoundup(post: RelatedPostSource): boolean {
  return placeList(post).length >= ROUNDUP_PLACE_MIN;
}

function compareSlug(left: string, right: string): number {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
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

function expandedRegions(places: readonly string[]): string[] {
  const regions = new Set<string>();
  for (const place of places) {
    if (REGIONS.has(place)) regions.add(place === "loire-valley" ? "loire" : place);
    const mapped = PLACE_TO_REGION[place];
    if (mapped) regions.add(mapped);
  }
  return [...regions];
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
 * same named railway route, a sibling destination, or a geographical region
 * from the place tags or from PLACE_TO_REGION.
 *
 * Rank: shared-place specificity (shared matches divided by the candidate's
 * place-tag count), then shared exact destinations, railway routes, sibling
 * destinations, shared regions, fewest inbound links so far, then slug A–Z.
 */
export function selectRelatedPosts<T extends RelatedPostSource>(
  current: RelatedPostSource,
  posts: readonly T[],
  limit = 3,
  now = new Date(),
  rank: RankContext = {}
): T[] {
  const max = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 3;
  if (max === 0) return [];

  const currentSlug = normalizePostSlug(current.slug);
  const excludedSlug = normalizePostSlug(EXCLUDED_SLUG);
  const currentPlaces = placeList(current);
  if (currentPlaces.length === 0) return [];

  const currentTiers = splitPlaces(currentPlaces);
  const currentRegions = expandedRegions(currentPlaces);
  const currentSet = new Set(currentPlaces);

  const ranked: {
    post: T;
    slug: string;
    specificity: number;
    exact: number;
    routes: number;
    sibling: number;
    regions: number;
    inbound: number;
  }[] = [];

  for (const post of posts) {
    const slug = normalizePostSlug(post.slug);
    if (!slug || slug === currentSlug || slug === excludedSlug) continue;
    if (isRetiredPostSlug(slug) || isMergedPostSlug(slug)) continue;
    if (!isPublished(post.published_at, now)) continue;
    if (!underInboundCap(slug, rank.inbound)) continue;

    const candidatePlaces = placeList(post);
    const candidateSet = new Set(candidatePlaces);
    const candidateRegions = new Set(expandedRegions(candidatePlaces));
    const exact = sharedCount(currentTiers.destinations, candidateSet);
    const routes = sharedCount(currentTiers.routes, candidateSet);
    const regions = sharedCount(currentRegions, candidateRegions);
    const sibling = siblingScore(currentSet, candidateSet);
    if (exact === 0 && routes === 0 && sibling === 0 && regions === 0) continue;

    const shared = exact + routes + sibling + regions;
    ranked.push({
      post,
      slug,
      specificity: shared / Math.max(candidatePlaces.length, 1),
      exact,
      routes,
      sibling,
      regions,
      inbound: inboundOf(slug, rank.inbound),
    });
  }

  ranked.sort((a, b) => {
    if (b.specificity !== a.specificity) return b.specificity - a.specificity;
    if (b.exact !== a.exact) return b.exact - a.exact;
    if (b.routes !== a.routes) return b.routes - a.routes;
    if (b.sibling !== a.sibling) return b.sibling - a.sibling;
    if (b.regions !== a.regions) return b.regions - a.regions;
    if (a.inbound !== b.inbound) return a.inbound - b.inbound;
    return compareSlug(a.slug, b.slug);
  });

  return ranked.slice(0, max).map((entry) => entry.post);
}

function preferCloserCards<T extends RelatedPostSource>(ranked: readonly T[]): T[] {
  const closer = ranked.filter((post) => !isRoundup(post));
  if (closer.length < 3) return [...ranked];
  const first = closer.slice(0, 3);
  const firstSlugs = new Set(first.map((post) => normalizePostSlug(post.slug)));
  return [...first, ...ranked.filter((post) => !firstSlugs.has(normalizePostSlug(post.slug)))];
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
  if (isRetiredPostSlug(slug) || isMergedPostSlug(slug)) return null;
  if (!isPublished(post.published_at, now)) return null;
  return slug;
}

function fallbackRank<T extends RelatedPostSource>(
  current: RelatedPostSource,
  posts: readonly T[],
  already: ReadonlySet<string>,
  mode: "theme" | "country",
  now: Date,
  inbound?: ReadonlyMap<string, number>
): T[] {
  const currentSlug = normalizePostSlug(current.slug);
  const excludedSlug = normalizePostSlug(EXCLUDED_SLUG);
  const currentCategories = categoryList(current);
  const currentCountries = tagsOf(currentCategories, COUNTRY_TAGS);
  const currentThemes = new Set(tagsOf(currentCategories, THEME_TAGS));
  if (currentCountries.length === 0) return [];

  const countrySet = new Set(currentCountries);
  const ranked: { post: T; slug: string; themes: number; inbound: number }[] = [];

  for (const post of posts) {
    const slug = isEligibleCandidate(post, currentSlug, excludedSlug, now);
    if (!slug || already.has(slug) || !underInboundCap(slug, inbound)) continue;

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
      inbound: inboundOf(slug, inbound),
    });
  }

  ranked.sort((a, b) => {
    if (b.themes !== a.themes) return b.themes - a.themes;
    if (a.inbound !== b.inbound) return a.inbound - b.inbound;
    return compareSlug(a.slug, b.slug);
  });

  return ranked.map((entry) => entry.post);
}

function underFallbackCap(slug: string, fallbackUse: Map<string, number>): boolean {
  return (fallbackUse.get(slug) ?? 0) < FALLBACK_APPEARANCE_CAP;
}

function baseContinuePicks<T extends RelatedPostSource>(
  current: RelatedPostSource,
  posts: readonly T[],
  now: Date,
  fallbackUse: Map<string, number>,
  inbound: Map<string, number>
): ContinuePick<T>[] {
  const picks: ContinuePick<T>[] = [];
  const seen = new Set<string>();
  const related = preferCloserCards(
    selectRelatedPosts(current, posts, posts.length, now, { inbound })
  );

  for (const post of related) {
    if (picks.length >= CONTINUE_EXPLORING_MAX) break;
    const slug = normalizePostSlug(post.slug);
    if (!slug || seen.has(slug) || !underInboundCap(slug, inbound)) continue;
    seen.add(slug);
    picks.push({ post, slug, kind: "primary" });
  }

  if (picks.length < CONTINUE_EXPLORING_MIN_MATCHES) {
    for (const post of fallbackRank(current, posts, seen, "theme", now, inbound)) {
      if (picks.length >= CONTINUE_EXPLORING_MIN_MATCHES) break;
      const slug = normalizePostSlug(post.slug);
      if (!slug || seen.has(slug) || !underFallbackCap(slug, fallbackUse)) continue;
      seen.add(slug);
      fallbackUse.set(slug, (fallbackUse.get(slug) ?? 0) + 1);
      picks.push({ post, slug, kind: "theme" });
    }
  }

  if (picks.length < CONTINUE_EXPLORING_MIN_MATCHES) {
    for (const post of fallbackRank(current, posts, seen, "country", now, inbound)) {
      if (picks.length >= CONTINUE_EXPLORING_MIN_MATCHES) break;
      const slug = normalizePostSlug(post.slug);
      if (!slug || seen.has(slug) || !underFallbackCap(slug, fallbackUse)) continue;
      seen.add(slug);
      fallbackUse.set(slug, (fallbackUse.get(slug) ?? 0) + 1);
      picks.push({ post, slug, kind: "country" });
    }
  }

  return picks;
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
  now: Date,
  inbound: ReadonlyMap<string, number>,
  allowCountryHosts: boolean
): T[] {
  const seen = new Set<string>();
  const hosts: T[] = [];
  const add = (post: T) => {
    const slug = normalizePostSlug(post.slug);
    if (!slug || seen.has(slug)) return;
    seen.add(slug);
    hosts.push(post);
  };

  for (const post of selectRelatedPosts(underlinked, posts, posts.length, now, { inbound })) add(post);
  if (allowCountryHosts) {
    for (const post of fallbackRank(underlinked, posts, seen, "theme", now, inbound)) add(post);
    for (const post of fallbackRank(underlinked, posts, seen, "country", now, inbound)) add(post);
  }
  return hosts;
}

function tryAddInbound<T extends RelatedPostSource>(
  hostPicks: ContinuePick<T>[],
  underlinked: T,
  underSlug: string,
  inbound: Map<string, number>
): boolean {
  if (hostPicks.some((pick) => pick.slug === underSlug)) return false;
  if (!underInboundCap(underSlug, inbound)) return false;

  if (hostPicks.length < CONTINUE_EXPLORING_MAX) {
    hostPicks.push({ post: underlinked, slug: underSlug, kind: "inbound" });
    inbound.set(underSlug, (inbound.get(underSlug) ?? 0) + 1);
    return true;
  }

  let replaceAt = -1;
  for (let i = hostPicks.length - 1; i >= 0; i -= 1) {
    if (hostPicks[i].kind !== "country") continue;
    replaceAt = i;
    break;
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
    if (!slug || seen.has(slug) || slug === excludedSlug || isRetiredPostSlug(slug) || isMergedPostSlug(slug)) continue;
    if (!isPublished(post.published_at, now)) continue;
    seen.add(slug);
    eligible.push(post);
  }

  eligible.sort((a, b) => {
    const left = normalizePostSlug(a.slug);
    const right = normalizePostSlug(b.slug);
    if (left < right) return -1;
    if (left > right) return 1;
    return 0;
  });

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
  const fallbackUse = new Map<string, number>();
  const inbound = new Map<string, number>();
  for (const post of eligible) inbound.set(normalizePostSlug(post.slug), 0);

  for (const post of eligible) {
    const picks = baseContinuePicks(post, eligible, now, fallbackUse, inbound);
    graph.set(normalizePostSlug(post.slug), picks);
    for (const pick of picks) {
      inbound.set(pick.slug, (inbound.get(pick.slug) ?? 0) + 1);
    }
  }

  const fillInbound = (target: number, allowCountryHosts: boolean) => {
    let progressed = true;
    let rounds = 0;
    while (progressed && rounds < eligible.length * Math.max(target, 1)) {
      progressed = false;
      rounds += 1;
      const underlinked = eligible
        .map((post) => ({ post, slug: normalizePostSlug(post.slug) }))
        .filter((entry) => (inbound.get(entry.slug) ?? 0) < target)
        .sort((a, b) => {
          const inboundDelta = (inbound.get(a.slug) ?? 0) - (inbound.get(b.slug) ?? 0);
          if (inboundDelta !== 0) return inboundDelta;
          return compareSlug(a.slug, b.slug);
        });

      for (const entry of underlinked) {
        if ((inbound.get(entry.slug) ?? 0) >= target) continue;
        if (!underInboundCap(entry.slug, inbound)) continue;
        for (const host of hostCandidates(entry.post, eligible, now, inbound, allowCountryHosts)) {
          if ((inbound.get(entry.slug) ?? 0) >= target) break;
          const hostSlug = normalizePostSlug(host.slug);
          if (!hostSlug || hostSlug === entry.slug) continue;
          const hostPicks = graph.get(hostSlug);
          if (!hostPicks) continue;
          if (tryAddInbound(hostPicks, entry.post, entry.slug, inbound)) progressed = true;
        }
      }
    }
  };

  fillInbound(CONTINUE_EXPLORING_MIN_INBOUND, false);
  fillInbound(1, true);
  fillInbound(CONTINUE_EXPLORING_MIN_INBOUND, true);

  return { eligible, graph, inbound };
}

/**
 * Continue Exploring for one article, computed from the cached listing.
 *
 * Each list is chosen by relevance first: shared place, route, sibling, or
 * mapped region, scored against how many place tags the other post has, up
 * to 6. Ties go to the post with fewer inbound links so far, then slug.
 * If that yields fewer than 3, fill to 3 with the same country plus the
 * closest theme, then the same country. A post may appear as a fallback on
 * at most FALLBACK_APPEARANCE_CAP lists, and may receive at most
 * INBOUND_LINK_CAP links in total. Roundups stay out of the first 3 cards
 * when 3 closer matches exist. Inbound fill may use an empty slot or
 * replace a country-level fallback. It never replaces a same-place,
 * same-route, same-region, or theme match.
 */
export function selectContinueExploring<T extends RelatedPostSource>(
  current: RelatedPostSource,
  posts: readonly T[],
  now = new Date()
): T[] {
  const currentSlug = normalizePostSlug(current.slug);
  if (!currentSlug || isRetiredPostSlug(currentSlug) || isMergedPostSlug(currentSlug)) return [];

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
