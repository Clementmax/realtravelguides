import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { readFileSync, writeFileSync } from "node:fs";

dotenv.config({ path: ".env.local" });

const DRY_RUN = process.argv.includes("--dry-run");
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

const HERO =
  "https://orjsrwlemsxjyexqbfqo.supabase.co/storage/v1/object/public/post-images/graphics/decorative-retro-hero-c8b96a03.webp";

const LEFTOVER =
  '<p data-testid="richTextElement"></p><h2>Real Travel Curated</h2><p></p><p>Handpicked insider secrets, local favorites, and cultural finds delivered to your inbox every week.</p><p>Email</p><p>Thanks for submitting!</p>';

const HERO_TAGS = [
  `<img src="${HERO}" alt="">`,
  `<img src="${HERO}" alt="" loading="lazy" decoding="async">`,
];

const BOOK =
  '<p>Planning a longer trip? Find practical rail itineraries, travel tips and independent travel advice in <a href="/books#touring-italy-by-train">Touring Italy by Train</a> by Elena Rossetti.</p>';

function leftoverIndex(body) {
  return body.indexOf(LEFTOVER);
}

function heroDirectlyAbove(body, leftoverAt) {
  const before = body.slice(0, leftoverAt);
  for (const tag of HERO_TAGS) {
    if (before.endsWith(tag)) return tag;
  }
  return null;
}

function describeDifference(slug, body) {
  const curated = body.search(/Real Travel Curated/i);
  const leftoverAt = leftoverIndex(body);
  const reasons = [];
  if (curated < 0) reasons.push("missing Real Travel Curated");
  if (leftoverAt < 0) reasons.push("leftover block HTML does not match the Orvieto sample");
  if ((body.match(/Real Travel Curated/gi) || []).length !== 1) {
    reasons.push("Real Travel Curated count is not 1");
  }
  if ((body.match(/Thanks for submitting!/g) || []).length !== 1) {
    reasons.push("Thanks for submitting! count is not 1");
  }
  if ((body.match(/Handpicked insider secrets, local favorites, and cultural finds delivered to your inbox every week\./g) || []).length !== 1) {
    reasons.push("Handpicked line count is not 1");
  }
  if (!body.includes(BOOK)) reasons.push("book-link paragraph missing or different");
  if (leftoverAt >= 0) {
    const after = body.slice(leftoverAt + LEFTOVER.length).replace(/^\s+/, "");
    if (!after.startsWith(BOOK)) reasons.push("book-link paragraph does not follow the leftover block");
    const hero = heroDirectlyAbove(body, leftoverAt);
    const heroCount = (body.match(/decorative-retro-hero-c8b96a03\.webp/g) || []).length;
    if (heroCount !== 1) reasons.push(`decorative-retro-hero count is ${heroCount}, expected 1`);
    if (!hero) reasons.push("decorative-retro-hero is not directly above the leftover block");
  }
  return reasons;
}

function cleanBody(body) {
  const leftoverAt = leftoverIndex(body);
  const hero = heroDirectlyAbove(body, leftoverAt);
  const start = leftoverAt - hero.length;
  return body.slice(0, start) + body.slice(leftoverAt + LEFTOVER.length);
}

const backup = JSON.parse(
  readFileSync("C:/Users/carol/OneDrive/Documents/rtg-posts-backup-2026-12-20.json", "utf8")
);
if (!Array.isArray(backup) || backup.length !== 182) {
  console.error("backup is not 182 rows");
  process.exit(1);
}

const supabase = createClient(url, key);
const { data, error } = await supabase.from("posts").select("slug,body").order("slug");
if (error) throw new Error(error.message);
if (data.length !== 182) {
  console.error(`live row count ${data.length}`);
  process.exit(1);
}

const bySlug = new Map(data.map((row) => [row.slug, row]));
const planned = [];

for (const slug of SLUGS) {
  const row = bySlug.get(slug);
  if (!row) {
    console.error(`STOP missing ${slug}`);
    process.exit(1);
  }
  const reasons = describeDifference(slug, row.body || "");
  if (reasons.length) {
    console.error(`STOP ${slug}`);
    for (const reason of reasons) console.error(`  ${reason}`);
    const idx = (row.body || "").search(/Real Travel Curated/i);
    if (idx >= 0) console.error((row.body || "").slice(Math.max(0, idx - 400), idx + 500));
    process.exit(1);
  }
  const next = cleanBody(row.body);
  if (next === row.body) {
    console.error(`STOP ${slug} cleanup made no change`);
    process.exit(1);
  }
  if (next.includes("Real Travel Curated") || next.includes("Thanks for submitting!") || next.includes("Handpicked insider secrets")) {
    console.error(`STOP ${slug} leftover text remains`);
    process.exit(1);
  }
  if (!next.includes(BOOK)) {
    console.error(`STOP ${slug} book paragraph lost`);
    process.exit(1);
  }
  if (next.includes("decorative-retro-hero-c8b96a03.webp")) {
    console.error(`STOP ${slug} decorative hero remains`);
    process.exit(1);
  }
  planned.push({ slug, beforeLen: row.body.length, afterLen: next.length, next });
  console.log(`OK ${slug} ${row.body.length} -> ${next.length}`);
}

writeFileSync(
  "C:/Users/carol/AppData/Local/Cursor/AgentStores/cursor_agent_stores/17dbfeb3-7e67-422b-a778-4e259b224abe/files/wix-cleanup-plan.json",
  JSON.stringify(
    planned.map(({ slug, beforeLen, afterLen, next }) => ({
      slug,
      beforeLen,
      afterLen,
      tail: next.slice(-400),
    })),
    null,
    2
  )
);

if (DRY_RUN) {
  console.log("dry_run_ok");
  process.exit(0);
}

for (const item of planned) {
  const { error: updateError } = await supabase
    .from("posts")
    .update({ body: item.next })
    .eq("slug", item.slug);
  if (updateError) {
    console.error(`UPDATE_FAILED ${item.slug} ${updateError.message}`);
    process.exit(1);
  }
  console.log(`UPDATED ${item.slug}`);
}

console.log("updates_done");
