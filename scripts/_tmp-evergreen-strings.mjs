import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

function normalize(slug) {
  return (slug || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const { data, error } = await supabase.from("posts").select("slug, title, excerpt, body, images");
if (error) throw new Error(error.message);
const byNorm = new Map(data.map((row) => [normalize(row.slug), row]));

function extract(body, start, end) {
  const i = body.indexOf(start);
  if (i < 0) return "NOT FOUND " + start;
  const j = body.indexOf(end, i);
  return body.slice(i, j < 0 ? i + 400 : j + end.length);
}

const paris = byNorm.get("paris-to-venice-by-train-across-switzerland-and-the-alps");
console.log("PARIS1", JSON.stringify(extract(paris.body, "For autumn 2026", "hour longer.")));
console.log("PARIS2", JSON.stringify(extract(paris.body, "Don't let that put you off.", "this autumn.")));

const brussels = byNorm.get("brussels-to-milan-by-night-train");
console.log("BRU", JSON.stringify(extract(brussels.body, "Check the new timetable", "particular date.")));

const palio = byNorm.get("the-palio-dei-rioni-castiglion-fiorentino-s-fiercest-tradition");
console.log("PALIO SENT", JSON.stringify(extract(palio.body, "Drums echoed", "Rioni</strong>.")));
console.log("PALIO 2026 count", (palio.body.match(/2026/g) || []).length);

const rome = byNorm.get("summer-in-rome-hidden-gems-cool-escapes");
console.log("ROME", JSON.stringify(extract(rome.body, "Palazzo delle Esposizioni", "around Rome.")));

const siena = byNorm.get("experiencing-the-palio-di-siena-by-train-what-to-know-before-you-go");
console.log("SIENA1", JSON.stringify(extract(siena.body, "The first Palio", "2025</strong>.")));
console.log("SIENA2", JSON.stringify(extract(siena.body, "Next Race Date", "2025")));

const sorrento = byNorm.get(
  "sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train"
);
console.log("SORRENTO 2026", (sorrento.body.match(/2026/g) || []).length);
console.log("SORRENTO Spring", (sorrento.body.match(/Spring/g) || []).length);
console.log("SORRENTO summer 2026", sorrento.body.includes("summer 2026"));
console.log("SORRENTO Summer 2026", sorrento.body.includes("Summer 2026"));

const xmas = byNorm.get("europes-most-magical-christmas-markets-to-visit-by-train");
const xmasDates = [...xmas.body.matchAll(/<strong>2026 [^<]+<\/strong>[^<]*/g)].map((m) => m[0]);
console.log("XMAS STRONG LINES");
for (const line of xmasDates) console.log(JSON.stringify(line));

const arezzo = byNorm.get("discover-the-arezzo-antiques-fair-tuscany-s-best-kept-market-secret");
console.log("AREZZO BLOCK", JSON.stringify(extract(arezzo.body, "📅", "</ul>")));

const markets = byNorm.get("5-must-visit-summer-food-markets-in-italy-all-accessible-by-train");
console.log("NEW EXCERPT LEN", "Italy's summer food markets bring local life to Rome, Tuscany, Florence, Venice and Naples, and many sit a short walk from the railway station.".length);

const retireNeedles = [
  "summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train",
  "Summer Festivals in Tuscany",
  "summer festivals in Tuscany",
];
for (const row of data) {
  const blob = `${row.slug}\n${row.title}\n${row.excerpt || ""}\n${row.body || ""}`;
  for (const n of retireNeedles) {
    if (blob.toLowerCase().includes(n.toLowerCase()) && row.slug !== "summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train") {
      console.log("OTHER REF", row.slug, n);
    }
  }
}

const florence = byNorm.get("48-hours-in-florence-this-autumn");
console.log("FLO TITLE", florence.title);
const lepuy = byNorm.get("le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring");
console.log("PUY TITLE", lepuy.title);
console.log("PUY excerpt", lepuy.excerpt);
