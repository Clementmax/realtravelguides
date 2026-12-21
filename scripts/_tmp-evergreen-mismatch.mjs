import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("missing credentials");
  process.exit(1);
}

function normalize(slug) {
  let decoded = slug || "";
  try {
    decoded = decodeURIComponent(decoded);
  } catch {}
  return decoded
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/æ/gi, "ae")
    .replace(/œ/gi, "oe")
    .replace(/ß/g, "ss")
    .normalize("NFC");
}

const supabase = createClient(url, key);
const { data, error } = await supabase.from("posts").select("slug, title, excerpt, body, images");
if (error) throw new Error(error.message);
const byNorm = new Map(data.map((row) => [normalize(row.slug), row]));

function snippet(hay, needle, radius = 90) {
  const i = hay.indexOf(needle);
  if (i < 0) return null;
  return hay.slice(Math.max(0, i - radius), i + needle.length + radius);
}

function showAround(label, hay, probes) {
  console.log("\n====", label, "====");
  for (const probe of probes) {
    const i = hay.indexOf(probe);
    console.log("PROBE", JSON.stringify(probe), "idx", i);
    if (i >= 0) console.log(hay.slice(Math.max(0, i - 70), i + probe.length + 90));
  }
}

const xmas = byNorm.get("europes-most-magical-christmas-markets-to-visit-by-train");
showAround("XMAS", xmas.body, [
  "2026 Christmas market dates",
  "2026 Christmas market season",
  "2026 Plaza Mayor",
  "2026 cathedral Christmas",
  "2026 market dates",
]);

const brussels = byNorm.get("brussels-to-milan-by-night-train");
showAround("BRUSSELS", brussels.body, ["Check the new timetable"]);

const paris = byNorm.get("paris-to-venice-by-train-across-switzerland-and-the-alps");
showAround("PARIS", paris.body, ["autumn 2026", "important caveat"]);

const palio = byNorm.get("the-palio-dei-rioni-castiglion-fiorentino-s-fiercest-tradition");
showAround("PALIO", palio.body, ["Drums echoed", "2026 Palio", "Porta Romano", "Porta Romana"]);
console.log("PALIO caption/alt dump:");
for (const m of palio.body.matchAll(/<(?:img|figcaption)[^>]*>[\s\S]{0,200}/g)) {
  if (/Porta|2026|Winning/i.test(m[0])) console.log(m[0]);
}

const rome = byNorm.get("summer-in-rome-hidden-gems-cool-escapes");
showAround("ROME", rome.body, ["Palazzo delle Esposizioni", "Albert Watson"]);

const arezzo = byNorm.get("discover-the-arezzo-antiques-fair-tuscany-s-best-kept-market-secret");
showAround("AREZZO", arezzo.body, ["Upcoming 2025", "For 2025"]);

const siena = byNorm.get("experiencing-the-palio-di-siena-by-train-what-to-know-before-you-go");
showAround("SIENA", siena.body, ["July 2", "August 16", "Next Race Date", "first Palio"]);

const sorrento = byNorm.get(
  "sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train"
);
console.log("\n==== SORRENTO IMAGES vs BODY ====");
console.log("images", JSON.stringify(sorrento.images, null, 2));
console.log("body has Spring 2026", sorrento.body.includes("Spring 2026"));
console.log("body img tags", [...sorrento.body.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]));

const markets = byNorm.get("5-must-visit-summer-food-markets-in-italy-all-accessible-by-train");
console.log("\n==== MARKETS EXCERPT ====");
console.log(JSON.stringify(markets.excerpt));

const florence = byNorm.get("48-hours-in-florence-this-autumn");
showAround("FLORENCE48", florence.body, ["this autumn and winter", "before April 2027"]);

const foodMarketsBody = markets.body;
showAround("FOODMARKETS", foodMarketsBody, ["this summer"]);
