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

const SLUGS = [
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
];

const supabase = createClient(url, key);
const { data, error } = await supabase
  .from("posts")
  .select("slug,title,excerpt,cover,categories,read_minutes,published_at,body,video_url,images,places")
  .order("slug");
if (error) throw new Error(error.message);

const backup = JSON.parse(
  readFileSync("C:/Users/carol/OneDrive/Documents/rtg-posts-backup-2026-12-20.json", "utf8")
);

console.log(`live_rows ${data.length}`);
console.log(`backup_rows ${backup.length}`);

const backupBySlug = new Map(backup.map((row) => [row.slug, row]));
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

let diffs = 0;
for (const row of data) {
  const prev = backupBySlug.get(row.slug);
  if (!prev) {
    console.log(`NEW_SLUG ${row.slug}`);
    diffs += 1;
    continue;
  }
  for (const field of fields) {
    if (JSON.stringify(row[field] ?? null) !== JSON.stringify(prev[field] ?? null)) {
      console.log(`DIFF ${row.slug} ${field}`);
      diffs += 1;
    }
  }
}
for (const row of backup) {
  if (!data.some((live) => live.slug === row.slug)) {
    console.log(`MISSING_LIVE ${row.slug}`);
    diffs += 1;
  }
}
console.log(`diff_count ${diffs}`);

function extractBlock(body) {
  const idx = body.search(/Real Travel Curated/i);
  if (idx < 0) return { found: false, snippet: body.slice(-800) };
  const start = Math.max(0, idx - 700);
  const end = Math.min(body.length, idx + 900);
  return { found: true, snippet: body.slice(start, end), index: idx };
}

const report = [];
for (const slug of SLUGS) {
  const row = data.find((item) => item.slug === slug);
  if (!row) {
    report.push({ slug, missing: true });
    continue;
  }
  const body = row.body || "";
  const extracted = extractBlock(body);
  report.push({
    slug,
    bodyLen: body.length,
    found: extracted.found,
    index: extracted.index ?? null,
    snippet: extracted.snippet,
  });
}

writeFileSync(
  "C:/Users/carol/AppData/Local/Cursor/AgentStores/cursor_agent_stores/17dbfeb3-7e67-422b-a778-4e259b224abe/files/wix-inspect.json",
  JSON.stringify(report, null, 2)
);
for (const item of report) {
  console.log("-----");
  console.log(item.slug);
  console.log(`found=${item.found} missing=${Boolean(item.missing)} len=${item.bodyLen ?? 0}`);
  if (item.snippet) console.log(item.snippet);
}
