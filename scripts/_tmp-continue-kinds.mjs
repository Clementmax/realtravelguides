import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

dotenv.config({ path: ".env.local" });

const outDir =
  "C:/Users/carol/AppData/Local/Cursor/AgentStores/cursor_agent_stores/17dbfeb3-7e67-422b-a778-4e259b224abe/files/compiled-related";
const { buildContinueExploringGraph, selectRelatedPosts } = await import(
  pathToFileURL(`${outDir}/related-posts.js`).href
);
const { normalizePostSlug } = await import(pathToFileURL(`${outDir}/slug.js`).href);
const { isRetiredPostSlug } = await import(pathToFileURL(`${outDir}/retired-posts.js`).href);

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
const { data, error } = await supabase
  .from("posts")
  .select("slug,title,categories,places,published_at");
if (error) throw new Error(error.message);

const listing = data.filter((post) => {
  const slug = normalizePostSlug(post.slug);
  return (
    slug !== "porto-ercole-weekend-getaway-beaches-forts-from-rome-by-train-1" &&
    !isRetiredPostSlug(slug)
  );
});

const { graph } = buildContinueExploringGraph(listing, new Date());

const SLUGS = [
  ["Matera", "matera-italy-s-city-of-stone-and-light"],
  ["San Marino", "day-trip-to-san-marino-europe-s-oldest-republic-by-train-bus"],
  ["Yellow Train", "the-yellow-train-train-jaune-france-s-most-dramatic-mountain-railway"],
  ["Gubbio", "gubbio-a-medieval-jewel-in-umbria-s-hills"],
  ["Bari", "bari-beyond-polignano-a-mare-and-alberobello-by-train"],
  ["Tours", "perfect-weekend-in-tours-by-train-loire-valley-castles-markets-riverfront-walks"],
  ["Cadiz", "discovering-cádiz-by-train-spain-s-ancient-atlantic-city"],
  ["Lugano", "a-long-weekend-in-lugano-mediterranean-vibes-meets-alpine-scenery"],
  ["Switzerland reasons", "7-reasons-switzerland-is-the-best-country-to-explore-by-train"],
  ["48 Hours in Florence", "48-hours-in-florence-this-autumn"],
];

const REGIONS = new Set([
  "alsace","asturias","beaujolais","brittany","burgundy","cote-d-azur","lavaux","le-marche","loire-valley","normandy","piedmont","pyrenees","ticino","tuscany","umbria","veneto","puglia","galicia","andalusia","emilia-romagna",
]);
const RAILWAY_ROUTES = new Set([
  "bernina","black-forest-railway","cevennes-line","circumetnea","glacier-express","goldenpass","gotthard","nice-menton-railway","train-des-pignes","train-jaune","voralpen-express",
]);
const NON_PLACE = new Set(["italy","france","switzerland","spain","culture","scenicroutes"]);
const COUNTRY = new Set(["italy","france","switzerland","spain"]);
const THEME = new Set(["culture","scenicroutes"]);
const SIBLINGS = [
  ["lucerne","lake-lucerne"],
  ["como","lake-como"],
  ["geneva","lake-geneva"],
  ["amalfi","amalfi-coast"],
];

function placesOf(post) {
  return [...new Set((post.places || []).map((v) => String(v).trim().toLowerCase()).filter((v) => v && !NON_PLACE.has(v)))];
}
function catsOf(post) {
  return [...new Set((post.categories || []).map((v) => String(v).trim().toLowerCase()).filter(Boolean))];
}
function split(places) {
  const destinations = [];
  const routes = [];
  const regions = [];
  for (const place of places) {
    if (RAILWAY_ROUTES.has(place)) routes.push(place);
    else if (REGIONS.has(place)) regions.push(place);
    else destinations.push(place);
  }
  return { destinations, routes, regions };
}
function sibling(current, candidate) {
  for (const [a, b] of SIBLINGS) {
    if ((current.has(a) && candidate.has(a)) || (current.has(b) && candidate.has(b))) continue;
    if ((current.has(a) && candidate.has(b)) || (current.has(b) && candidate.has(a))) return `${a}/${b}`;
  }
  return null;
}

function relevanceReason(current, candidate) {
  const currentPlaces = placesOf(current);
  const candidateSet = new Set(placesOf(candidate));
  const currentSet = new Set(currentPlaces);
  const currentTiers = split(currentPlaces);
  const sharedDest = currentTiers.destinations.filter((tag) => candidateSet.has(tag));
  const sharedRoutes = currentTiers.routes.filter((tag) => candidateSet.has(tag));
  const sharedRegions = currentTiers.regions.filter((tag) => candidateSet.has(tag));
  const sib = sibling(currentSet, candidateSet);
  if (sharedDest.length || sharedRoutes.length || sharedRegions.length || sib) {
    const bits = [];
    if (sharedDest.length) bits.push(`shared destination ${sharedDest.join(", ")}`);
    if (sharedRoutes.length) bits.push(`shared railway route ${sharedRoutes.join(", ")}`);
    if (sib) bits.push(`sibling destination ${sib}`);
    if (sharedRegions.length) bits.push(`shared region ${sharedRegions.join(", ")}`);
    return bits.join("; ");
  }
  const currentCats = catsOf(current);
  const candCats = catsOf(candidate);
  const sharedCountry = currentCats.filter((tag) => COUNTRY.has(tag) && candCats.includes(tag));
  const sharedTheme = currentCats.filter((tag) => THEME.has(tag) && candCats.includes(tag));
  if (sharedCountry.length && sharedTheme.length) {
    return `same country ${sharedCountry.join(", ")} and shared theme ${sharedTheme.join(", ")}`;
  }
  if (sharedCountry.length) return `same country ${sharedCountry.join(", ")}`;
  return "no shared place, theme, or country visible";
}

const bySlug = new Map(listing.map((post) => [normalizePostSlug(post.slug), post]));
const report = [];
for (const [label, slug] of SLUGS) {
  const current = bySlug.get(normalizePostSlug(slug));
  const picks = graph.get(normalizePostSlug(slug)) || [];
  const primary = selectRelatedPosts(current, listing, 6).map((p) => p.slug);
  report.push({
    label,
    slug: current.slug,
    title: current.title,
    places: current.places,
    categories: current.categories,
    primaryBeforeInbound: primary,
    links: picks.map((pick, index) => ({
      order: index + 1,
      display: index < 3 ? "image card" : "text link",
      slug: pick.slug,
      title: pick.post.title,
      kind: pick.kind,
      reason:
        pick.kind === "inbound"
          ? `inbound fill so this article reaches 3 inbound Continue Exploring links; host relevance: ${relevanceReason(current, pick.post)}`
          : pick.kind === "primary"
            ? `primary: ${relevanceReason(current, pick.post)}`
            : pick.kind === "theme"
              ? `theme fallback: ${relevanceReason(current, pick.post)}`
              : `country fallback: ${relevanceReason(current, pick.post)}`,
    })),
  });
}

writeFileSync(
  "C:/Users/carol/AppData/Local/Cursor/AgentStores/cursor_agent_stores/17dbfeb3-7e67-422b-a778-4e259b224abe/files/continue-exploring-kinds.json",
  JSON.stringify(report, null, 2)
);
console.log(JSON.stringify(report, null, 2));
