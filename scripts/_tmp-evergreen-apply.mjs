import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { readFileSync, writeFileSync } from "node:fs";

dotenv.config({ path: ".env.local" });

const APPLY = process.argv.includes("--apply");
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

function replaceOnce(hay, oldText, newText, slug) {
  const count = hay.split(oldText).length - 1;
  if (count !== 1) {
    throw new Error(`${slug}: expected 1 occurrence of ${JSON.stringify(oldText.slice(0, 80))}, found ${count}`);
  }
  return hay.replace(oldText, newText);
}

function replaceAllExact(hay, oldText, newText, slug, expected) {
  const count = hay.split(oldText).length - 1;
  if (count !== expected) {
    throw new Error(`${slug}: expected ${expected} occurrence(s) of ${JSON.stringify(oldText.slice(0, 80))}, found ${count}`);
  }
  return hay.split(oldText).join(newText);
}

const backup = JSON.parse(readFileSync("reports/evergreen-backup.json", "utf8"));
if (backup.count !== 19 || backup.posts.length !== 19) {
  throw new Error("backup row count is not 19");
}

const supabase = createClient(url, key);
const { data, error } = await supabase
  .from("posts")
  .select("slug, title, excerpt, body, images");
if (error) throw new Error(error.message);
const byNorm = new Map(data.map((row) => [normalize(row.slug), row]));

const results = [];

function current(slug) {
  const row = byNorm.get(normalize(slug));
  if (!row) throw new Error("missing row " + slug);
  const backed = backup.posts.find((p) => normalize(p.slug) === normalize(slug));
  if (!backed) throw new Error("slug not in backup " + slug);
  if (backed.title !== row.title || backed.excerpt !== row.excerpt || backed.body !== row.body) {
    throw new Error("stored row changed since backup: " + row.slug);
  }
  return row;
}

function editXmas(row) {
  let body = row.body;
  const pairs = [
    [
      "<strong>2026 Christmas market dates:</strong> 27 November to 24 December.",
      "<strong>Christmas market dates:</strong> 27 November to 24 December. Confirm the current year's dates before travelling.",
      2,
    ],
    [
      "<strong>2026 Christmas market dates:</strong> 23 November to 29 December.",
      "<strong>Christmas market dates:</strong> 23 November to 29 December. Confirm the current year's dates before travelling.",
      1,
    ],
    [
      "<strong>2026 Christmas market dates:</strong> 26 November to 23 December for the principal traditional markets.",
      "<strong>Christmas market dates:</strong> 26 November to 23 December for the principal traditional markets. Confirm the current year's dates before travelling.",
      1,
    ],
    [
      "<strong>2026 Christmas market dates:</strong> Dates vary by market, with traditional markets generally running until around Christmas Eve.",
      "<strong>Christmas market dates:</strong> Dates vary by market, with traditional markets generally running until around Christmas Eve.",
      1,
    ],
    [
      "<strong>2026 Christmas market dates:</strong> 20 November to 24 December.",
      "<strong>Christmas market dates:</strong> 20 November to 24 December. Confirm the current year's dates before travelling.",
      1,
    ],
    [
      "<strong>2026 Christmas market season:</strong> Late November to 6 January 2027.",
      "<strong>Christmas market season:</strong> Late November to 6 January. Confirm the current year's dates before travelling.",
      2,
    ],
    [
      "<strong>2026 Christmas market dates:</strong> 27 November to 6 January 2027.",
      "<strong>Christmas market dates:</strong> 27 November to 6 January. Confirm the current year's dates before travelling.",
      1,
    ],
    [
      "<strong>2026 Plaza Mayor Christmas market dates:</strong> 27 November to 31 December.",
      "<strong>Plaza Mayor Christmas market dates:</strong> 27 November to 31 December. Confirm the current year's dates before travelling.",
      1,
    ],
    [
      "<strong>2026 cathedral Christmas market dates:</strong> 16 November to 23 December. Selected other festive markets and attractions continue into January.",
      "<strong>Cathedral Christmas market dates:</strong> 16 November to 23 December. Selected other festive markets and attractions continue into January. Confirm the current year's dates before travelling.",
      1,
    ],
    [
      "<strong>2026 Christmas market dates:</strong> 20 November to 23 December.",
      "<strong>Christmas market dates:</strong> 20 November to 23 December. Confirm the current year's dates before travelling.",
      1,
    ],
    [
      "<strong>2026 market dates:</strong> Rathausplatz runs from 13 November to 26 December. The Schönbrunn market is scheduled to continue until 6 January 2027.",
      "<strong>Market dates:</strong> Rathausplatz runs from 13 November to 26 December. The Schönbrunn market is scheduled to continue until 6 January. Confirm the current year's dates before travelling.",
      1,
    ],
    [
      "<strong>2026 Christmas market dates:</strong> 19 November to 1 January 2027 for the principal historic centre market.",
      "<strong>Christmas market dates:</strong> 19 November to 1 January for the principal historic centre market. Confirm the current year's dates before travelling.",
      1,
    ],
  ];
  for (const [oldText, newText, expected] of pairs) {
    body = replaceAllExact(body, oldText, newText, row.slug, expected);
  }
  body = replaceOnce(
    body,
    "European railway timetables undergo their annual major change in mid-December. In 2026, the change takes place on 13 December.",
    "European railway timetables undergo their annual major change in mid-December.",
    row.slug
  );
  body = replaceOnce(
    body,
    "Whether you're planning a last-minute festive escape, a winter adventure or looking ahead to Christmas 2027, travelling by train allows you to discover more of Europe at your own pace.",
    "Whether you're planning a last-minute festive escape, a winter adventure or looking ahead to Christmas, travelling by train allows you to discover more of Europe at your own pace.",
    row.slug
  );
  body = replaceOnce(
    body,
    "And if you're looking for a Christmas gift for someone who loves to travel, why not give them the inspiration to plan their own European rail adventure in 2027?",
    "And if you're looking for a Christmas gift for someone who loves to travel, why not give them the inspiration to plan their own European rail adventure?",
    row.slug
  );
  body = replaceOnce(
    body,
    "Travel information and principal Christmas market dates relate to the 2026–27 festive season. Train journey times are approximate and vary by service. Always check current timetables and seasonal opening hours before travelling.",
    "Travel information and principal Christmas market dates are a guide only. Dates change each year. Train journey times are approximate and vary by service. Always check current timetables and seasonal opening hours before travelling.",
    row.slug
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

function editBrussels(row) {
  let body = row.body;
  body = replaceOnce(
    body,
    "And the service is already evolving. From December 2026, a revised route through Belgium and the Netherlands brings the sleeper within easier reach of even more European travellers.",
    "And the service is already evolving. A revised route through Belgium and the Netherlands brings the sleeper within easier reach of even more European travellers.",
    row.slug
  );
  body = replaceOnce(
    body,
    "Under the revised timetable introduced in December 2026, the train heads north towards Antwerp before crossing into the Netherlands, stopping at Breda and Eindhoven, then continuing towards Cologne in Germany.",
    "Under the revised timetable, the train heads north towards Antwerp before crossing into the Netherlands, stopping at Breda and Eindhoven, then continuing towards Cologne in Germany.",
    row.slug
  );
  body = replaceOnce(
    body,
    "New for December 2026: More Ways to Reach Italy by Sleeper",
    "More Ways to Reach Italy by Sleeper",
    row.slug
  );
  body = replaceOnce(
    body,
    "From 13 December 2026, the train serves Antwerp, Breda and Eindhoven before continuing towards Cologne, opening up direct overnight connections from the southern Netherlands to Switzerland and northern Italy.",
    "The train serves Antwerp, Breda and Eindhoven before continuing towards Cologne, opening up direct overnight connections from the southern Netherlands to Switzerland and northern Italy.",
    row.slug
  );
  body = replaceOnce(
    body,
    "Check the new timetable.</strong> From 13 December 2026, the service follows a revised route through Antwerp, Breda and Eindhoven. Check the operating days and departure times for your particular date.",
    "Check the new timetable.</strong> The service follows a revised route through Antwerp, Breda and Eindhoven. Check the operating days and departure times for your particular date.",
    row.slug
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

function editFlorence48(row) {
  const body = replaceOnce(
    row.body,
    "If you're visiting before April 2027, make time for the Artemisia Gentileschi exhibition at the Museo degli Innocenti. It's one of the most interesting cultural reasons to visit Florence this autumn and winter.",
    "If you're visiting before April 2027, make time for the Artemisia Gentileschi exhibition at the Museo degli Innocenti. It's one of the most interesting cultural reasons to visit Florence while the exhibition is open.",
    row.slug
  );
  return {
    title: "48 Hours in Florence: Renaissance Masterpieces, Hidden Courtyards and the Art of Avoiding the Crowds",
    excerpt: row.excerpt,
    body,
  };
}

function editLondonZurich(row) {
  const body = replaceOnce(
    row.body,
    "It is open throughout the year, although the experience changes dramatically with the seasons. In 2026, longer daytime opening operates through the main growing season before hours shorten during autumn.",
    "It is open throughout the year, although the experience changes dramatically with the seasons. Longer daytime opening operates through the main growing season before hours shorten during autumn.",
    row.slug
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

function editParisVenice(row) {
  let body = row.body;
  body = replaceOnce(
    body,
    "For autumn 2026 there is one important caveat. Engineering works in France are affecting some TGV Lyria services between Paris and Basel/Zurich between <strong>17 August and 29 October</strong>, with some trains cancelled or diverted and certain journeys taking around an hour longer.",
    "Check your exact train before booking. Engineering works can affect some TGV Lyria services between Paris and Basel/Zurich, with some trains cancelled or diverted and certain journeys taking around an hour longer.",
    row.slug
  );
  body = replaceOnce(
    body,
    "Don't let that put you off. It simply makes checking your exact train before booking particularly important this autumn.",
    "Don't let that put you off. It simply makes checking your exact train before booking particularly important.",
    row.slug
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

function editMadrid(row) {
  const body = replaceOnce(
    row.body,
    "El Doncel and nearby Molino de Alcuneza both hold Michelin stars in the 2026 guide, while newer restaurants and gastro-bars have expanded the range of more informal choices.",
    "El Doncel and nearby Molino de Alcuneza both hold Michelin stars, while newer restaurants and gastro-bars have expanded the range of more informal choices.",
    row.slug
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

function editGeneva(row) {
  const body = replaceOnce(
    row.body,
    "Timetables vary considerably by season, so check the 2026 schedule rather than assuming a particular boat will operate.",
    "Timetables vary considerably by season, so check the current schedule rather than assuming a particular boat will operate.",
    row.slug
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

function editPilatus(row) {
  const body = replaceOnce(
    row.body,
    "The cogwheel railway normally operates from spring to late autumn, while the boat element has a shorter operating season. In 2026, the cogwheel railway is scheduled to run from 11 May to 29 November, while the full boat-based Golden Round Trip operates until 18 October.",
    "The cogwheel railway normally operates from spring to late autumn, while the boat element has a shorter operating season. Check the current year's operating dates for the cogwheel railway and the full boat-based Golden Round Trip before travelling.",
    row.slug
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

function editPalioRioni(row) {
  let body = row.body;
  body = replaceOnce(
    body,
    "Drums echoed through the streets, church bells rang out across the rooftops, and supporters of <strong>Porta Romana</strong>&nbsp;celebrated another memorable victory in the <strong>2026 Palio dei Rioni</strong>.",
    "Drums echoed through the streets, church bells rang out across the rooftops, and supporters of <strong>Porta Romana</strong>&nbsp;celebrated another memorable victory in the <strong>Palio dei Rioni</strong>.",
    row.slug
  );
  body = replaceAllExact(
    body,
    "The Winning Team: Porta Romano wins the Palio dei Rioni 2026",
    "The Winning Team: Porta Romana wins the Palio dei Rioni",
    row.slug,
    2
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

function editMontecchio(row) {
  const body = replaceOnce(
    row.body,
    "Visitors arriving this summer will discover far more than a picturesque castle.",
    "Visitors will discover far more than a picturesque castle.",
    row.slug
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

function editLePuy(row) {
  return {
    title: "Le Puy-en-Velay by Train: A Wild, Spiritual Escape",
    excerpt: row.excerpt,
    body: row.body,
  };
}

function editSorrento(row) {
  let body = row.body;
  body = replaceOnce(
    body,
    "For summer 2026, planning ahead is key — Sorrento remains calmer than many Amalfi towns, but demand for accommodation, ferries and beach clubs is high.",
    "Planning ahead is key — Sorrento remains calmer than many Amalfi towns, but demand for accommodation, ferries and beach clubs is high.",
    row.slug
  );
  body = replaceOnce(
    body,
    "Where to Stay (Book Early for Summer 2026)",
    "Where to Stay (Book Early for Summer)",
    row.slug
  );
  const images = (row.images || []).map((image) => {
    const alt = image.alt || "";
    if (alt === "Sorrento Weekend Spring 2026 – How to Plan the Perfect Coastal Escape by Train") {
      return { ...image, alt: "Sorrento Weekend: How to Plan the Perfect Coastal Escape by Train" };
    }
    if (alt === "Sorrento Weekend Spring 2026 – How to Plan the Perfect Coastal Escape by Train — sorrento 2") {
      return { ...image, alt: "Sorrento Weekend: How to Plan the Perfect Coastal Escape by Train — sorrento 2" };
    }
    if (alt === "Sorrento Weekend Spring 2026 – How to Plan the Perfect Coastal Escape by Train — sorrento 5") {
      return { ...image, alt: "Sorrento Weekend: How to Plan the Perfect Coastal Escape by Train — sorrento 5" };
    }
    return image;
  });
  const changedAlts = images.filter((image, i) => image.alt !== row.images[i].alt).length;
  if (changedAlts !== 3) {
    throw new Error("sorrento: expected 3 image alt updates, got " + changedAlts);
  }
  return {
    title: "Sorrento Weekend: How to Plan the Perfect Coastal Escape by Train",
    excerpt: row.excerpt,
    body,
    images,
  };
}

function editWineries(row) {
  return {
    title: "Best Tuscan Wineries to Visit by Train",
    excerpt: row.excerpt,
    body: row.body,
  };
}

function editSalerno(row) {
  const body = replaceOnce(
    row.body,
    "The airport currently offers direct access to Salerno from Ryanair, Easyjet and Volotea, with a new terminal under construction for completion in 2026/7.",
    "The airport currently offers direct access to Salerno from Ryanair, Easyjet and Volotea, with a new terminal under construction.",
    row.slug
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

function editRome(row) {
  const body = replaceOnce(
    row.body,
    "<strong>Palazzo delle Esposizioni</strong>: Grand exhibition space currently showing a landmark exhibition of the legendary Albert Watson with over 200 of his photographs taken in and around Rome.",
    "<strong>Palazzo delle Esposizioni</strong>: Grand exhibition space with rotating photography and art shows.",
    row.slug
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

function editSecretFlorence(row) {
  return {
    title: "Secret Corners of Florence to Discover",
    excerpt: row.excerpt,
    body: row.body,
  };
}

function editArezzo(row) {
  let body = row.body;
  body = replaceOnce(
    body,
    "📅&nbsp;Upcoming 2025 Dates",
    "📅&nbsp;When the fair takes place",
    row.slug
  );
  body = replaceOnce(
    body,
    "The fair takes place on <strong>the first weekend of every month</strong>, including both Saturday and Sunday. For 2025, here are some key dates to mark:",
    "The fair takes place on <strong>the first weekend of every month</strong>, including both Saturday and Sunday. Check the current year's first-weekend calendar before travelling.",
    row.slug
  );
  body = replaceOnce(
    body,
    '<ul><li aria-level="1"><p><strong>August 2–3</strong></p></li><li aria-level="1"><p><strong>September 6–7</strong></p></li><li aria-level="1"><p><strong>October 4–5</strong></p></li><li aria-level="1"><p><strong>November 1–2</strong></p></li><li aria-level="1"><p><strong>December 6–7</strong></p></li></ul>',
    "",
    row.slug
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

function editFoodMarkets(row) {
  const excerpt =
    "Italy's summer food markets bring local life to Rome, Tuscany, Florence, Venice and Naples, and many sit a short walk from the railway station.";
  if (excerpt.length !== 143) throw new Error("food markets excerpt length " + excerpt.length);
  const body = replaceOnce(
    row.body,
    "If you’re heading to Italy this summer and want to experience local life beyond the usual tourist sites, don’t miss the country’s vibrant <strong>food markets</strong>.",
    "If you’re heading to Italy and want to experience local life beyond the usual tourist sites, don’t miss the country’s vibrant <strong>food markets</strong>.",
    row.slug
  );
  return { title: row.title, excerpt, body };
}

function editSiena(row) {
  let body = row.body;
  body = replaceOnce(
    body,
    "The first Palio of the season took place on <strong>July 2</strong>, and the city is now preparing for the second and even more anticipated race on <strong>August 16, 2025</strong>.",
    "The Palio is held twice each summer, on 2 July and 16 August.",
    row.slug
  );
  body = replaceOnce(
    body,
    "🏆&nbsp;Next Race Date: Palio dell'Assunta</strong>: August 16, 2025",
    "🏆&nbsp;Race dates: Palio di Provenzano on 2 July and Palio dell'Assunta on 16 August</strong>",
    row.slug
  );
  body = replaceOnce(
    body,
    "Following a dramatic July race, the focus now shifts to the August Palio.",
    "After the July race, attention turns to the August Palio.",
    row.slug
  );
  return { title: row.title, excerpt: row.excerpt, body };
}

const editors = [
  ["europes-most-magical-christmas-markets-to-visit-by-train", editXmas],
  ["brussels-to-milan-by-night-train", editBrussels],
  ["48-hours-in-florence-this-autumn", editFlorence48],
  ["london-to-zurich-by-train-via-strasbourg-and-lake-constance", editLondonZurich],
  ["paris-to-venice-by-train-across-switzerland-and-the-alps", editParisVenice],
  ["madrid-to-siguenza-by-train-a-medieval-escape-into-the-heart-of-castile", editMadrid],
  ["exploring-lake-geneva-by-train-the-lavaux-vineyards-vevey-montreux-and-chillon", editGeneva],
  ["mount-pilatus-by-train-lucerne-s-most-spectacular-mountain-day-trip", editPilatus],
  ["the-palio-dei-rioni-castiglion-fiorentino-s-fiercest-tradition", editPalioRioni],
  ["castello-di-montecchio-vesponi-the-forgotten-fortress-above-tuscany-s-lost-lake", editMontecchio],
  ["le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring", editLePuy],
  ["sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train", editSorrento],
  ["best-wineries-to-visit-by-train-and-balloon-in-tuscany-this-autumn", editWineries],
  ["salerno-the-southern-amalfi-coast-a-local-alternative", editSalerno],
  ["summer-in-rome-hidden-gems-cool-escapes", editRome],
  ["secret-corners-of-florence-where-to-escape-the-crowds-this-summer", editSecretFlorence],
  ["discover-the-arezzo-antiques-fair-tuscany-s-best-kept-market-secret", editArezzo],
  ["5-must-visit-summer-food-markets-in-italy-all-accessible-by-train", editFoodMarkets],
  ["experiencing-the-palio-di-siena-by-train-what-to-know-before-you-go", editSiena],
];

const prepared = [];
for (const [slug, editor] of editors) {
  const row = current(slug);
  const next = editor(row);
  prepared.push({ slug: row.slug, before: row, after: next });
  console.log(
    "READY",
    row.slug,
    "titleChanged",
    row.title !== next.title,
    "excerptChanged",
    row.excerpt !== next.excerpt,
    "bodyChanged",
    row.body !== next.body,
    "imagesChanged",
    Boolean(next.images)
  );
}

writeFileSync(
  "reports/_tmp-evergreen-prepared.json",
  JSON.stringify(
    prepared.map((item) => ({
      slug: item.slug,
      title: item.after.title,
      excerpt: item.after.excerpt,
      bodyChanged: item.before.body !== item.after.body,
    })),
    null,
    2
  )
);

if (!APPLY) {
  console.log("dry-run only; pass --apply to write");
  process.exit(0);
}

for (const item of prepared) {
  const patch = {
    title: item.after.title,
    excerpt: item.after.excerpt,
    body: item.after.body,
  };
  if (item.after.images) patch.images = item.after.images;
  const { error: updateError } = await supabase.from("posts").update(patch).eq("slug", item.slug);
  if (updateError) throw new Error(item.slug + ": " + updateError.message);
  results.push(item.slug);
  console.log("UPDATED", item.slug);
}

const { data: verify, error: verifyError } = await supabase
  .from("posts")
  .select("slug, title, excerpt, body, images, places, categories, published_at, read_minutes")
  .in(
    "slug",
    prepared.map((item) => item.slug)
  );
if (verifyError) throw new Error(verifyError.message);

for (const item of prepared) {
  const row = verify.find((r) => r.slug === item.slug);
  if (!row) throw new Error("missing after update " + item.slug);
  if (row.title !== item.after.title) throw new Error("title mismatch " + item.slug);
  if (row.excerpt !== item.after.excerpt) throw new Error("excerpt mismatch " + item.slug);
  if (row.body !== item.after.body) throw new Error("body mismatch " + item.slug);
  if (item.after.images && JSON.stringify(row.images) !== JSON.stringify(item.after.images)) {
    throw new Error("images mismatch " + item.slug);
  }
}

const untouched = [
  "europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027",
  "munich-to-milan-and-rome-by-frecciarossa",
  "5-easy-day-trips-from-bordeaux-by-trainwine-villages-atlantic-air-medieval-streets",
  "spoleto-by-train",
  "nantes-the-atlantic-coast-in-spring-a-perfect-car-free-escape",
  "summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train",
];
const { data: untouchedRows, error: untouchedError } = await supabase
  .from("posts")
  .select("slug, title, excerpt, body, places, categories")
  .in("slug", untouched);
if (untouchedError) throw new Error(untouchedError.message);
for (const slug of untouched) {
  const row = untouchedRows.find((r) => r.slug === slug);
  if (!row) throw new Error("untouched missing " + slug);
}
const retired = untouchedRows.find(
  (r) => r.slug === "summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train"
);
const retiredBackup = JSON.parse(readFileSync("reports/summer-festivals-retire-backup.json", "utf8"));
if (
  retired.title !== retiredBackup.title ||
  retired.excerpt !== retiredBackup.excerpt ||
  retired.body !== retiredBackup.body
) {
  throw new Error("retired article row was changed");
}

console.log("updated count", results.length);
console.log("retired row still present", retired.slug, JSON.stringify(retired.places));
