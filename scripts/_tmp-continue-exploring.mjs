import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

dotenv.config({ path: ".env.local" });

const require = createRequire("C:/Users/carol/OneDrive/Documents/realtravelguides/package.json");
const ts = require("typescript");
const repo = "C:/Users/carol/OneDrive/Documents/realtravelguides";
const outDir =
  "C:/Users/carol/AppData/Local/Cursor/AgentStores/cursor_agent_stores/17dbfeb3-7e67-422b-a778-4e259b224abe/files/compiled-related";
mkdirSync(outDir, { recursive: true });

function compile(name, rewrite) {
  let source = readFileSync(`${repo}/lib/${name}.ts`, "utf8");
  if (rewrite) source = rewrite(source);
  const result = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
    },
    fileName: `${name}.ts`,
  });
  writeFileSync(`${outDir}/${name}.js`, result.outputText);
}

compile("slug");
compile("retired-posts", (source) =>
  source.replaceAll('from "@/lib/slug"', 'from "./slug.js"')
);
compile("related-posts", (source) =>
  source
    .replaceAll('from "@/lib/slug"', 'from "./slug.js"')
    .replaceAll('from "@/lib/retired-posts"', 'from "./retired-posts.js"')
);

const { selectContinueExploring, selectRelatedPosts } = await import(
  pathToFileURL(`${outDir}/related-posts.js`).href
);
const { normalizePostSlug } = await import(pathToFileURL(`${outDir}/slug.js`).href);
const { isRetiredPostSlug } = await import(pathToFileURL(`${outDir}/retired-posts.js`).href);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(url, key);
const { data, error } = await supabase
  .from("posts")
  .select("slug,title,categories,places,published_at")
  .order("published_at", { ascending: false });
if (error) throw new Error(error.message);

const UNLISTED = new Set(["porto-ercole-weekend-getaway-beaches-forts-from-rome-by-train-1"]);
const listing = data.filter((post) => {
  const slug = normalizePostSlug(post.slug);
  return !UNLISTED.has(slug) && !isRetiredPostSlug(slug);
});

const needles = [
  { label: "Matera", test: (p) => /matera/i.test(p.slug) || /matera/i.test(p.title) },
  { label: "San Marino", test: (p) => /san-marino/i.test(p.slug) || /san marino/i.test(p.title) },
  { label: "Yellow Train", test: (p) => /yellow-train|train-jaune|train-yellow/i.test(p.slug) || /yellow train|train jaune/i.test(p.title) },
  { label: "Gubbio", test: (p) => /gubbio/i.test(p.slug) || /gubbio/i.test(p.title) },
  { label: "Bari", test: (p) => /(^|-)bari(-|$)/i.test(p.slug) || /\bbari\b/i.test(p.title) },
  { label: "Tours", test: (p) => /(^|-)tours(-|$)/i.test(p.slug) || /\btours\b/i.test(p.title) },
  { label: "Cadiz", test: (p) => /cadiz|cádiz/i.test(p.slug) || /c[aá]diz/i.test(p.title) },
  { label: "Lugano", test: (p) => /lugano/i.test(p.slug) || /lugano/i.test(p.title) },
  {
    label: "Switzerland reasons",
    test: (p) => p.slug === "7-reasons-switzerland-is-the-best-country-to-explore-by-train",
  },
  {
    label: "48 Hours in Florence",
    test: (p) => /48-hours.*florence|florence.*48/i.test(p.slug) || /48 hours in florence/i.test(p.title),
  },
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

function reasonFor(current, candidate, listingPosts) {
  const currentPlaces = placesOf(current);
  const candidatePlaces = placesOf(candidate);
  const currentSet = new Set(currentPlaces);
  const candidateSet = new Set(candidatePlaces);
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
    return `primary: ${bits.join("; ")}`;
  }

  const currentCats = catsOf(current);
  const candCats = catsOf(candidate);
  const sharedCountry = currentCats.filter((tag) => COUNTRY.has(tag) && candCats.includes(tag));
  const sharedTheme = currentCats.filter((tag) => THEME.has(tag) && candCats.includes(tag));
  if (sharedCountry.length && sharedTheme.length) {
    return `theme fallback: same country ${sharedCountry.join(", ")} and shared theme ${sharedTheme.join(", ")}`;
  }
  if (sharedCountry.length) {
    return `country fallback: same country ${sharedCountry.join(", ")}`;
  }
  return "inbound fill: added so this article is linked from enough other Continue Exploring lists";
}

const report = [];
for (const needle of needles) {
  const matches = listing.filter(needle.test);
  const allMatches = data.filter(needle.test);
  report.push({
    label: needle.label,
    listingMatches: matches.map((p) => ({ slug: p.slug, title: p.title, places: p.places, categories: p.categories })),
    allMatches: allMatches.map((p) => p.slug),
  });
}

const lists = [];
for (const needle of needles) {
  const matches = listing.filter(needle.test);
  if (matches.length !== 1) {
    lists.push({ label: needle.label, error: `expected 1 listing match, found ${matches.length}`, matches: matches.map((p) => p.slug) });
    continue;
  }
  const current = matches[0];
  const related = selectContinueExploring(current, listing);
  const primary = selectRelatedPosts(current, listing, 6);
  const primarySlugs = new Set(primary.map((p) => normalizePostSlug(p.slug)));
  lists.push({
    label: needle.label,
    slug: current.slug,
    title: current.title,
    places: current.places,
    categories: current.categories,
    links: related.map((post, index) => ({
      order: index + 1,
      kind: index < 3 ? "image card" : "text link",
      slug: post.slug,
      title: post.title,
      places: post.places,
      categories: post.categories,
      reason: reasonFor(current, post, listing),
      inPrimarySix: primarySlugs.has(normalizePostSlug(post.slug)),
    })),
  });
}

const out = { listingCount: listing.length, needles: report, lists };
writeFileSync(
  "C:/Users/carol/AppData/Local/Cursor/AgentStores/cursor_agent_stores/17dbfeb3-7e67-422b-a778-4e259b224abe/files/continue-exploring-review.json",
  JSON.stringify(out, null, 2)
);
console.log(JSON.stringify(out, null, 2));
