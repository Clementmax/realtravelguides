import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { mkdirSync, writeFileSync } from "node:fs";

dotenv.config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(url, key);

const slugs = [
  "genoa-italy-s-underrated-maritime-gem",
  "genoa-italy-s-grand-maritime-city-of-palaces-and-hidden-streets",
  "orvieto-day-trip-by-train-medieval-charm-between-rome-florence",
  "orvieto-italy-s-dramatic-hill-town-above-the-umbrian-plains",
  "a-perfect-weekend-in-nantes-by-train-creative-energy-river-light-atlantic-flavours",
  "nantes-the-atlantic-coast-in-spring-a-perfect-car-free-escape",
  "a-weekend-in-naples-culture-chaos-culinary-magic",
  "naples-in-spring-a-foodie-weekend-by-train",
  "hidden-day-trips-from-venice-by-train-explore-the-veneto-beyond-the-crowds",
  "5-easy-day-trips-from-venice-by-train",
  "walking-the-cinque-terre-portofino-trails-trains-coastline",
  "cinque-terre-by-train-in-spring-best-places-to-visit-travel-tips-walks-where-to-stay",
  "day-trips-from-milan-by-train-lakes-hill-towns-easy-escapes",
  "5-easy-day-trips-from-milan-by-train",
  "summer-day-trips-from-naples-by-train-cool-escapes-hidden-gems",
  "5-easy-day-trips-from-naples-by-train",
];

const { data, error } = await supabase
  .from("posts")
  .select("slug,title,excerpt,body,published_at")
  .in("slug", slugs);
if (error) throw new Error(error.message);

const outDir =
  "C:/Users/carol/AppData/Local/Cursor/AgentStores/cursor_agent_stores/17dbfeb3-7e67-422b-a778-4e259b224abe/files/merge-sources";
mkdirSync(outDir, { recursive: true });

function htmlToText(html) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|h1|h2|h3|h4|li|div|figure|figcaption|tr)>/gi, "\n")
    .replace(/<li\b[^>]*>/gi, "- ")
    .replace(/<h2\b[^>]*>/gi, "\n## ")
    .replace(/<h3\b[^>]*>/gi, "\n### ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#39;/g, "'")
    .replace(/&rsquo;/g, "'")
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

console.log(`found ${data.length} of ${slugs.length}`);
for (const slug of slugs) {
  const row = data.find((item) => item.slug === slug);
  if (!row) {
    console.log(`MISSING ${slug}`);
    continue;
  }
  writeFileSync(`${outDir}/${slug}.html`, row.body || "");
  writeFileSync(
    `${outDir}/${slug}.txt`,
    `${row.title}\n${row.published_at}\n\n${htmlToText(row.body || "")}\n`
  );
  console.log(`${slug} body=${(row.body || "").length}`);
}
