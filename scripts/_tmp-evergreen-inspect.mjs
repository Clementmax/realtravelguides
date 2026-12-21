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

const backup = JSON.parse(readFileSync("reports/evergreen-backup.json", "utf8"));
console.log("backup opens", true);
console.log("backup count", backup.count, backup.posts.length);

const supabase = createClient(url, key);
const { data, error } = await supabase
  .from("posts")
  .select("slug, title, excerpt, body, images, places, categories");
if (error) throw new Error(error.message);

const byNorm = new Map(data.map((row) => [normalize(row.slug), row]));

const checks = {
  "europes-most-magical-christmas-markets-to-visit-by-train": [
    "2026 Christmas market dates: 27 November to 24 December.",
    "2026 Christmas market dates: 23 November to 29 December.",
    "2026 Christmas market dates: 26 November to 23 December for the principal traditional markets.",
    "2026 Christmas market dates: Dates vary by market, with traditional markets generally running until around Christmas Eve.",
    "2026 Christmas market dates: 20 November to 24 December.",
    "2026 Christmas market season: Late November to 6 January 2027.",
    "2026 Christmas market dates: 27 November to 6 January 2027.",
    "2026 Plaza Mayor Christmas market dates: 27 November to 31 December.",
    "2026 cathedral Christmas market dates: 16 November to 23 December. Selected other festive markets and attractions continue into January.",
    "2026 Christmas market dates: 20 November to 23 December.",
    "2026 Christmas market dates: 27 November to 24 December.",
    "2026 market dates: Rathausplatz runs from 13 November to 26 December. The Schönbrunn market is scheduled to continue until 6 January 2027.",
    "2026 Christmas market dates: 19 November to 1 January 2027 for the principal historic centre market.",
    "European railway timetables undergo their annual major change in mid-December. In 2026, the change takes place on 13 December.",
    "Whether you're planning a last-minute festive escape, a winter adventure or looking ahead to Christmas 2027, travelling by train allows you to discover more of Europe at your own pace.",
    "And if you're looking for a Christmas gift for someone who loves to travel, why not give them the inspiration to plan their own European rail adventure in 2027?",
    "Travel information and principal Christmas market dates relate to the 2026–27 festive season. Train journey times are approximate and vary by service. Always check current timetables and seasonal opening hours before travelling.",
  ],
  "brussels-to-milan-by-night-train": [
    "And the service is already evolving. From December 2026, a revised route through Belgium and the Netherlands brings the sleeper within easier reach of even more European travellers.",
    "Under the revised timetable introduced in December 2026, the train heads north towards Antwerp before crossing into the Netherlands, stopping at Breda and Eindhoven, then continuing towards Cologne in Germany.",
    "New for December 2026: More Ways to Reach Italy by Sleeper",
    "From 13 December 2026, the train serves Antwerp, Breda and Eindhoven before continuing towards Cologne, opening up direct overnight connections from the southern Netherlands to Switzerland and northern Italy.",
    "Check the new timetable. From 13 December 2026, the service follows a revised route through Antwerp, Breda and Eindhoven. Check the operating days and departure times for your particular date.",
  ],
  "48-hours-in-florence-this-autumn": [
    "If you're visiting before April 2027, make time for the Artemisia Gentileschi exhibition at the Museo degli Innocenti. It's one of the most interesting cultural reasons to visit Florence this autumn and winter.",
  ],
  "london-to-zurich-by-train-via-strasbourg-and-lake-constance": [
    "It is open throughout the year, although the experience changes dramatically with the seasons. In 2026, longer daytime opening operates through the main growing season before hours shorten during autumn.",
  ],
  "paris-to-venice-by-train-across-switzerland-and-the-alps": [
    "For autumn 2026 there is one important caveat. Engineering works in France are affecting some TGV Lyria services between Paris and Basel/Zurich between 17 August and 29 October, with some trains cancelled or diverted and certain journeys taking around an hour longer.",
    "Don't let that put you off. It simply makes checking your exact train before booking particularly important this autumn.",
  ],
  "madrid-to-siguenza-by-train-a-medieval-escape-into-the-heart-of-castile": [
    "El Doncel and nearby Molino de Alcuneza both hold Michelin stars in the 2026 guide, while newer restaurants and gastro-bars have expanded the range of more informal choices.",
  ],
  "exploring-lake-geneva-by-train-the-lavaux-vineyards-vevey-montreux-and-chillon": [
    "Timetables vary considerably by season, so check the 2026 schedule rather than assuming a particular boat will operate.",
  ],
  "mount-pilatus-by-train-lucerne-s-most-spectacular-mountain-day-trip": [
    "The cogwheel railway normally operates from spring to late autumn, while the boat element has a shorter operating season. In 2026, the cogwheel railway is scheduled to run from 11 May to 29 November, while the full boat-based Golden Round Trip operates until 18 October.",
  ],
  "the-palio-dei-rioni-castiglion-fiorentino-s-fiercest-tradition": [
    "Drums echoed through the streets, church bells rang out across the rooftops, and supporters of Porta Romana celebrated another memorable victory in the 2026 Palio dei Rioni.",
    "The Winning Team: Porta Romano wins the Palio dei Rioni 2026",
  ],
  "castello-di-montecchio-vesponi-the-forgotten-fortress-above-tuscany-s-lost-lake": [
    "Visitors arriving this summer will discover far more than a picturesque castle.",
  ],
  "sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train": [
    "For summer 2026, planning ahead is key — Sorrento remains calmer than many Amalfi towns, but demand for accommodation, ferries and beach clubs is high.",
    "Where to Stay (Book Early for Summer 2026)",
  ],
  "salerno-the-southern-amalfi-coast-a-local-alternative": [
    "The airport currently offers direct access to Salerno from Ryanair, Easyjet and Volotea, with a new terminal under construction for completion in 2026/7.",
  ],
  "summer-in-rome-hidden-gems-cool-escapes": [
    "Palazzo delle Esposizioni: Grand exhibition space currently showing a landmark exhibition of the legendary Albert Watson with over 200 of his photographs taken in and around Rome.",
  ],
  "discover-the-arezzo-antiques-fair-tuscany-s-best-kept-market-secret": [
    "📅 Upcoming 2025 Dates",
    "The fair takes place on the first weekend of every month, including both Saturday and Sunday. For 2025, here are some key dates to mark:",
    "August 2–3",
    "September 6–7",
    "October 4–5",
    "November 1–2",
    "December 6–7",
  ],
  "5-must-visit-summer-food-markets-in-italy-all-accessible-by-train": [
    "If you’re heading to Italy this summer and want to experience local life beyond the usual tourist sites, don’t miss the country’s vibrant food markets.",
  ],
  "experiencing-the-palio-di-siena-by-train-what-to-know-before-you-go": [
    "The first Palio of the season took place on July 2, and the city is now preparing for the second and even more anticipated race on August 16, 2025.",
    "🏆 Next Race Date: Palio dell'Assunta: August 16, 2025",
    "Following a dramatic July race, the focus now shifts to the August Palio.",
  ],
};

const mismatches = [];
for (const [slug, phrases] of Object.entries(checks)) {
  const row = byNorm.get(normalize(slug));
  if (!row) {
    mismatches.push({ slug, phrase: "(row missing)" });
    continue;
  }
  const hay = `${row.title}\n${row.excerpt || ""}\n${row.body || ""}\n${JSON.stringify(row.images || [])}`;
  for (const phrase of phrases) {
    const count = hay.split(phrase).length - 1;
    if (count === 0) mismatches.push({ slug: row.slug, phrase, count });
    else console.log("FOUND", count, row.slug, phrase.slice(0, 80));
  }
}

console.log("MISMATCH COUNT", mismatches.length);
for (const m of mismatches) console.log("MISMATCH", m.slug, JSON.stringify(m.phrase));

const palio = byNorm.get("the-palio-dei-rioni-castiglion-fiorentino-s-fiercest-tradition");
const palioText = `${palio.title}\n${palio.excerpt}\n${palio.body}\n${JSON.stringify(palio.images)}`;
console.log("PALIO Porta Romana count", (palioText.match(/Porta Romana/g) || []).length);
console.log("PALIO Porta Romano count", (palioText.match(/Porta Romano/g) || []).length);
const palioHits = [];
for (const m of palioText.matchAll(/Porta Roman[oa][^<]{0,80}/g)) palioHits.push(m[0]);
console.log("PALIO HITS", JSON.stringify(palioHits, null, 2));
console.log("PALIO images", JSON.stringify(palio.images, null, 2));

const sorrento = byNorm.get(
  "sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train"
);
console.log("SORRENTO title", sorrento.title);
const sorrentoAlts = [...(sorrento.body || "").matchAll(/alt="([^"]*)"/g)].map((m) => m[1]);
console.log("SORRENTO body alts", JSON.stringify(sorrentoAlts, null, 2));
console.log("SORRENTO images", JSON.stringify(sorrento.images, null, 2));
const sorrentoCaptions = [...(sorrento.body || "").matchAll(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/g)].map(
  (m) => m[1]
);
console.log("SORRENTO captions", JSON.stringify(sorrentoCaptions, null, 2));

const arezzo = byNorm.get("discover-the-arezzo-antiques-fair-tuscany-s-best-kept-market-secret");
const idx = arezzo.body.indexOf("Upcoming 2025");
console.log("AREZZO snippet", arezzo.body.slice(Math.max(0, idx - 80), idx + 900));

const markets = byNorm.get("5-must-visit-summer-food-markets-in-italy-all-accessible-by-train");
console.log("MARKETS excerpt", markets.excerpt);
console.log("MARKETS excerpt length", (markets.excerpt || "").length);
console.log("MARKETS this summer count", ((markets.body || "").match(/this summer/gi) || []).length);

const titles = [
  ["48-hours-in-florence-this-autumn", byNorm.get("48-hours-in-florence-this-autumn").title],
  ["le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring", byNorm.get("le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring").title],
  ["sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train", sorrento.title],
  ["best-wineries-to-visit-by-train-and-balloon-in-tuscany-this-autumn", byNorm.get("best-wineries-to-visit-by-train-and-balloon-in-tuscany-this-autumn").title],
  ["secret-corners-of-florence-where-to-escape-the-crowds-this-summer", byNorm.get("secret-corners-of-florence-where-to-escape-the-crowds-this-summer").title],
];
for (const [slug, title] of titles) console.log("TITLE", slug, title);

const RETIRE_SLUG = "summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train";
const RETIRE_TITLE = "Summer Festivals in Tuscany & Umbria (July–August) — All Reachable by Train!";
const refs = [];
for (const row of data) {
  const body = row.body || "";
  const blob = `${row.title}\n${row.excerpt || ""}\n${body}`;
  const slugHit = blob.includes(RETIRE_SLUG) || blob.includes("/post/" + RETIRE_SLUG);
  const titleHit =
    blob.includes(RETIRE_TITLE) ||
    blob.includes("Summer Festivals in Tuscany") ||
    blob.includes("summer festivals in tuscany");
  if (slugHit || titleHit) {
    refs.push({
      slug: row.slug,
      slugHit,
      titleHit,
    });
  }
}
console.log("RETIRE REFS", JSON.stringify(refs, null, 2));

writeFileSync(
  "reports/_tmp-evergreen-inspect.json",
  JSON.stringify({ mismatches, refs }, null, 2)
);
