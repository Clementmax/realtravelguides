import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";

dotenv.config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("missing credentials");
  process.exit(1);
}

const EDIT_SLUGS = [
  "europes-most-magical-christmas-markets-to-visit-by-train",
  "brussels-to-milan-by-night-train",
  "48-hours-in-florence-this-autumn",
  "london-to-zurich-by-train-via-strasbourg-and-lake-constance",
  "paris-to-venice-by-train-across-switzerland-and-the-alps",
  "madrid-to-siguenza-by-train-a-medieval-escape-into-the-heart-of-castile",
  "exploring-lake-geneva-by-train-the-lavaux-vineyards-vevey-montreux-and-chillon",
  "mount-pilatus-by-train-lucerne-s-most-spectacular-mountain-day-trip",
  "the-palio-dei-rioni-castiglion-fiorentino-s-fiercest-tradition",
  "castello-di-montecchio-vesponi-the-forgotten-fortress-above-tuscany-s-lost-lake",
  "le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring",
  "sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train",
  "best-wineries-to-visit-by-train-and-balloon-in-tuscany-this-autumn",
  "salerno-the-southern-amalfi-coast-a-local-alternative",
  "summer-in-rome-hidden-gems-cool-escapes",
  "secret-corners-of-florence-where-to-escape-the-crowds-this-summer",
  "discover-the-arezzo-antiques-fair-tuscany-s-best-kept-market-secret",
  "5-must-visit-summer-food-markets-in-italy-all-accessible-by-train",
  "experiencing-the-palio-di-siena-by-train-what-to-know-before-you-go",
];

const RETIRE_SLUG = "summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train";

function normalize(slug) {
  let decoded = slug || "";
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // already decoded
  }
  return decoded
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/æ/gi, "ae")
    .replace(/œ/gi, "oe")
    .replace(/ß/g, "ss")
    .normalize("NFC");
}

const supabase = createClient(url, key);
const { data, error } = await supabase
  .from("posts")
  .select("slug, title, excerpt, body, places, categories, images");
if (error) throw new Error(error.message);
if (!data) throw new Error("no posts returned");

const byNorm = new Map();
for (const row of data) {
  byNorm.set(normalize(row.slug), row);
}

const missing = [];
const posts = [];
for (const wanted of EDIT_SLUGS) {
  const row = byNorm.get(normalize(wanted));
  if (!row) {
    missing.push(wanted);
    continue;
  }
  posts.push({
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body,
  });
}

const retired = byNorm.get(normalize(RETIRE_SLUG));
if (!retired) missing.push(RETIRE_SLUG);

if (missing.length) {
  console.error("missing slugs:", missing.join(", "));
  process.exit(1);
}

if (posts.length !== 19) {
  console.error("expected 19 edit rows, got", posts.length);
  process.exit(1);
}

mkdirSync("reports", { recursive: true });

const backup = {
  exported_at: new Date().toISOString(),
  note: "Backup of current stored title, excerpt, and body immediately before evergreen edits.",
  count: posts.length,
  posts,
};

writeFileSync("reports/evergreen-backup.json", JSON.stringify(backup, null, 2));

const retiredBackup = {
  exported_at: new Date().toISOString(),
  note: "Backup of the summer festivals article before retirement. Row kept in Supabase.",
  slug: retired.slug,
  title: retired.title,
  excerpt: retired.excerpt,
  body: retired.body,
  places: retired.places,
  categories: retired.categories,
};
writeFileSync(
  "reports/summer-festivals-retire-backup.json",
  JSON.stringify(retiredBackup, null, 2)
);

const opened = JSON.parse(readFileSync("reports/evergreen-backup.json", "utf8"));
const openedRetired = JSON.parse(
  readFileSync("reports/summer-festivals-retire-backup.json", "utf8")
);

console.log("edit backup count", opened.count);
console.log("edit backup posts", opened.posts.length);
console.log(
  "edit slugs",
  opened.posts.map((p) => p.slug).join("\n")
);
console.log("retired slug", openedRetired.slug);
console.log("retired title", openedRetired.title);
console.log("retired places", JSON.stringify(openedRetired.places));
console.log("retired categories", JSON.stringify(openedRetired.categories));
console.log("retired body length", (openedRetired.body || "").length);
console.log("total posts fetched", data.length);
