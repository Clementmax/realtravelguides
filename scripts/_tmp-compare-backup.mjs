import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { readFileSync, writeFileSync } from "node:fs";

dotenv.config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("missing credentials");
  process.exit(1);
}

const SLUGS = new Set([
  "orvieto-day-trip-by-train-medieval-charm-between-rome-florence",
  "a-veneto-journey-by-train-wines-villas-timeless-towns",
  "bologna-foodie-day-trip-the-best-food-markets-by-train-from-milan-or-florence",
  "caserta-palace-by-train-day-trip-from-naples-to-the-reggia",
  "exploring-the-aeolian-islands-seven-volcanic-jewels-off-sicily-s-coast",
  "lake-trasimeno-by-train-castiglione-del-lago-island-adventures",
  "ostia-antica-day-trip-ancient-roman-port-coast-by-train-from-rome",
  "paestum-day-trip-ancient-greek-temples-mozzarella-farms-by-train-from-salerno",
  "pisa-day-trip-by-train-from-florence-tower-squares-riverside-walks",
  "roman-ruins-by-train-from-naples-pompeii-herculaneum-beyond",
  "truffle-brunello-weekend-from-florence-san-miniato-montalcino-by-train",
  "truffle-season-in-italy-white-vs-black-where-to-hunt-taste-in-2025",
  "tuscany-umbria-autumn-food-festivals-2025-chestnuts-chocolate-truffles-by-train",
  "venice-in-autumn-at-the-biennale-2025-where-to-eat-stay-near-the-pavilions",
]);

const HERO =
  "https://orjsrwlemsxjyexqbfqo.supabase.co/storage/v1/object/public/post-images/graphics/decorative-retro-hero-c8b96a03.webp";
const LEFTOVER =
  '<p data-testid="richTextElement"></p><h2>Real Travel Curated</h2><p></p><p>Handpicked insider secrets, local favorites, and cultural finds delivered to your inbox every week.</p><p>Email</p><p>Thanks for submitting!</p>';
const HERO_TAGS = [
  `<img src="${HERO}" alt="">`,
  `<img src="${HERO}" alt="" loading="lazy" decoding="async">`,
];

function expectedBody(before) {
  const leftoverAt = before.indexOf(LEFTOVER);
  if (leftoverAt < 0) return null;
  const prefix = before.slice(0, leftoverAt);
  const hero = HERO_TAGS.find((tag) => prefix.endsWith(tag));
  if (!hero) return null;
  return before.slice(0, leftoverAt - hero.length) + before.slice(leftoverAt + LEFTOVER.length);
}

const backup = JSON.parse(
  readFileSync("C:/Users/carol/OneDrive/Documents/rtg-posts-backup-2026-12-20.json", "utf8")
);
if (!Array.isArray(backup) || backup.length !== 182) {
  console.error("backup is not 182 rows");
  process.exit(1);
}

const supabase = createClient(url, key);
const { data, error } = await supabase
  .from("posts")
  .select("slug,title,excerpt,cover,categories,read_minutes,published_at,body,video_url,images,places")
  .order("slug");
if (error) throw new Error(error.message);

const fields = [
  "slug",
  "title",
  "excerpt",
  "cover",
  "categories",
  "read_minutes",
  "published_at",
  "body",
  "video_url",
  "images",
  "places",
];

const backupBySlug = new Map(backup.map((row) => [row.slug, row]));
const liveBySlug = new Map(data.map((row) => [row.slug, row]));
const problems = [];
const changed = [];

if (data.length !== 182) problems.push(`live_rows ${data.length}`);

for (const live of data) {
  const prev = backupBySlug.get(live.slug);
  if (!prev) {
    problems.push(`NEW_SLUG ${live.slug}`);
    continue;
  }
  const fieldDiffs = [];
  for (const field of fields) {
    if (JSON.stringify(live[field] ?? null) !== JSON.stringify(prev[field] ?? null)) {
      fieldDiffs.push(field);
    }
  }
  if (!fieldDiffs.length) continue;
  changed.push({ slug: live.slug, fields: fieldDiffs });
  if (!SLUGS.has(live.slug)) {
    problems.push(`UNEXPECTED_ROW ${live.slug} ${fieldDiffs.join(",")}`);
    continue;
  }
  if (fieldDiffs.length !== 1 || fieldDiffs[0] !== "body") {
    problems.push(`UNEXPECTED_FIELDS ${live.slug} ${fieldDiffs.join(",")}`);
    continue;
  }
  const expected = expectedBody(prev.body || "");
  if (expected == null) {
    problems.push(`BACKUP_BLOCK_MISMATCH ${live.slug}`);
    continue;
  }
  if (live.body !== expected) {
    problems.push(`BODY_NOT_EXACT_CLEANUP ${live.slug}`);
    continue;
  }
  if (
    live.body.includes("Real Travel Curated") ||
    live.body.includes("Thanks for submitting!") ||
    live.body.includes("Handpicked insider secrets") ||
    live.body.includes("decorative-retro-hero-c8b96a03.webp")
  ) {
    problems.push(`LEFTOVER_REMAINS ${live.slug}`);
  }
  if (!live.body.includes("Touring Italy by Train")) {
    problems.push(`BOOK_PARAGRAPH_MISSING ${live.slug}`);
  }
}

for (const prev of backup) {
  if (!liveBySlug.has(prev.slug)) problems.push(`MISSING_LIVE ${prev.slug}`);
}

for (const slug of SLUGS) {
  if (!changed.some((row) => row.slug === slug)) {
    problems.push(`EXPECTED_CHANGE_MISSING ${slug}`);
  }
}

const report = {
  live_rows: data.length,
  backup_rows: backup.length,
  changed_count: changed.length,
  changed,
  problems,
};
writeFileSync(
  "C:/Users/carol/AppData/Local/Cursor/AgentStores/cursor_agent_stores/17dbfeb3-7e67-422b-a778-4e259b224abe/files/wix-compare.json",
  JSON.stringify(report, null, 2)
);
console.log(JSON.stringify(report, null, 2));
if (problems.length) process.exit(1);
