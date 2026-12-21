const articles = [
  {
    slug: "europes-most-magical-christmas-markets-to-visit-by-train",
    title: "Europe's Most Magical Christmas Markets to Visit by Train",
    titleChanged: false,
    removed: [
      "2026 Christmas market dates",
      "2026 Christmas market season",
      "2026 Plaza Mayor",
      "2026 cathedral Christmas",
      "2026 market dates",
      "In 2026, the change takes place on 13 December",
      "Christmas 2027",
      "rail adventure in 2027",
      "2026–27 festive season",
      "6 January 2027",
      "1 January 2027",
    ],
  },
  {
    slug: "brussels-to-milan-by-night-train",
    title: "Brussels to Milan by Night Train: Europe's New Sleeper Journey Through the Swiss Alps",
    titleChanged: false,
    removed: [
      "From December 2026",
      "introduced in December 2026",
      "New for December 2026",
      "From 13 December 2026",
    ],
  },
  {
    slug: "48-hours-in-florence-this-autumn",
    title: "48 Hours in Florence: Renaissance Masterpieces, Hidden Courtyards and the Art of Avoiding the Crowds",
    titleChanged: true,
    removed: ["This Autumn", "this autumn and winter"],
  },
  {
    slug: "london-to-zurich-by-train-via-strasbourg-and-lake-constance",
    title: "London to Zürich by Train: Take the Long Way via Strasbourg and Lake Constance",
    titleChanged: false,
    removed: ["In 2026, longer daytime opening"],
  },
  {
    slug: "paris-to-venice-by-train-across-switzerland-and-the-alps",
    title: "Paris to Venice by Train: Across Switzerland and the Alps",
    titleChanged: false,
    removed: [
      "For autumn 2026",
      "17 August and 29 October",
      "particularly important this autumn",
    ],
  },
  {
    slug: "madrid-to-siguenza-by-train-a-medieval-escape-into-the-heart-of-castile",
    title: "Madrid to Sigüenza by Train: A Medieval Escape into the Heart of Castile",
    titleChanged: false,
    removed: ["Michelin stars in the 2026 guide"],
  },
  {
    slug: "exploring-lake-geneva-by-train-the-lavaux-vineyards-vevey-montreux-and-chillon",
    title: "Exploring Lake Geneva by Train: The Lavaux Vineyards, Vevey, Montreux and Chillon",
    titleChanged: false,
    removed: ["check the 2026 schedule"],
  },
  {
    slug: "mount-pilatus-by-train-lucerne-s-most-spectacular-mountain-day-trip",
    title: "Mount Pilatus by Train: Lucerne’s Most Spectacular Mountain Day Trip",
    titleChanged: false,
    removed: [
      "In 2026, the cogwheel railway is scheduled to run from 11 May to 29 November",
      "Golden Round Trip operates until 18 October",
    ],
  },
  {
    slug: "the-palio-dei-rioni-castiglion-fiorentino-s-fiercest-tradition",
    title: "The Palio dei Rioni: Castiglion Fiorentino's Fiercest Tradition",
    titleChanged: false,
    removed: [
      "victory in the 2026 Palio dei Rioni",
      "Porta Romano",
      "Palio dei Rioni 2026",
    ],
  },
  {
    slug: "castello-di-montecchio-vesponi-the-forgotten-fortress-above-tuscany-s-lost-lake",
    title: "Castello di Montecchio Vesponi: The Forgotten Fortress Above Tuscany's Lost Lake",
    titleChanged: false,
    removed: ["Visitors arriving this summer"],
  },
  {
    slug: "le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring",
    title: "Le Puy-en-Velay by Train: A Wild, Spiritual Escape",
    titleChanged: true,
    removed: ["A Wild, Spiritual Escape this Autumn", "Escape in Autumn"],
  },
  {
    slug: "sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train",
    title: "Sorrento Weekend: How to Plan the Perfect Coastal Escape by Train",
    titleChanged: true,
    removed: [
      "Sorrento Weekend Spring 2026",
      "For summer 2026",
      "Book Early for Summer 2026",
    ],
  },
  {
    slug: "best-wineries-to-visit-by-train-and-balloon-in-tuscany-this-autumn",
    title: "Best Tuscan Wineries to Visit by Train",
    titleChanged: true,
    removed: ["Best Tuscan Wineries to Visit by Train this autumn"],
  },
  {
    slug: "salerno-the-southern-amalfi-coast-a-local-alternative",
    title: "Salerno & the Hidden Amalfi Coast: Vietri, Cetara and Erchie",
    titleChanged: false,
    removed: ["completion in 2026/7"],
  },
  {
    slug: "summer-in-rome-hidden-gems-cool-escapes",
    title: "Summer in Rome: Hidden Gems & Cool Escapes!",
    titleChanged: false,
    removed: ["currently showing a landmark exhibition of the legendary Albert Watson"],
  },
  {
    slug: "secret-corners-of-florence-where-to-escape-the-crowds-this-summer",
    title: "Secret Corners of Florence to Discover",
    titleChanged: true,
    removed: ["Secret Corners of Florence to discover this Autumn!"],
  },
  {
    slug: "discover-the-arezzo-antiques-fair-tuscany-s-best-kept-market-secret",
    title: "Discover the Arezzo Antiques Fair: Tuscany’s Best-Kept Market Secret",
    titleChanged: false,
    removed: [
      "Upcoming 2025 Dates",
      "For 2025, here are some key dates to mark",
      "August 2–3",
      "September 6–7",
      "October 4–5",
      "November 1–2",
      "December 6–7",
    ],
  },
  {
    slug: "5-must-visit-summer-food-markets-in-italy-all-accessible-by-train",
    title: "5 Must-Visit Summer Food Markets in Italy (All Accessible by Train!)",
    titleChanged: false,
    removed: ["Italy this summer"],
  },
  {
    slug: "experiencing-the-palio-di-siena-by-train-what-to-know-before-you-go",
    title: "Experiencing the Palio di Siena by Train: What to Know Before You Go",
    titleChanged: false,
    removed: [
      "now preparing for the second and even more anticipated race on August 16, 2025",
      "Next Race Date: Palio dell'Assunta: August 16, 2025",
      "Following a dramatic July race, the focus now shifts to the August Palio.",
    ],
  },
];

function decode(html) {
  return html
    .replace(/&nbsp;/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#8217;/g, "’")
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—");
}

let failed = false;
for (const article of articles) {
  const url = `https://www.realtravelguides.com/post/${article.slug}`;
  const res = await fetch(url, { redirect: "manual" });
  const html = decode(await res.text());
  const titleOk = !article.titleChanged || html.includes(article.title);
  const leftover = article.removed.filter((phrase) => html.includes(phrase));
  const ok = res.status === 200 && titleOk && leftover.length === 0;
  if (!ok) failed = true;
  console.log(
    JSON.stringify({
      slug: article.slug,
      status: res.status,
      titleOk,
      leftover,
      ok,
    })
  );
}

const retiredUrl =
  "https://www.realtravelguides.com/post/summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train";
const retiredRes = await fetch(retiredUrl, { redirect: "manual" });
const retiredHtml = await retiredRes.text();
console.log(
  JSON.stringify({
    retiredStatus: retiredRes.status,
    retiredGone: retiredHtml.includes("This article is no longer available"),
  })
);

const sitemapRes = await fetch("https://www.realtravelguides.com/sitemap.xml");
const sitemap = await sitemapRes.text();
const sitemapCount = [...sitemap.matchAll(/<loc>/g)].length;
console.log(
  JSON.stringify({
    sitemapStatus: sitemapRes.status,
    sitemapCount,
    retiredInSitemap: sitemap.includes(
      "summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train"
    ),
  })
);

const listingUrls = [
  "https://www.realtravelguides.com/",
  "https://www.realtravelguides.com/journeysbyrail",
  "https://www.realtravelguides.com/journeysbyrail/categories/italy",
  "https://www.realtravelguides.com/journeysbyrail/categories/culture",
  "https://www.realtravelguides.com/post/perfect-winter-weekend-in-lecce-by-train-baroque-beauty-quiet-streets-southern-warmth",
  "https://www.realtravelguides.com/post/umbria-by-train-perugia-assisi-spoleto-in-one-trip",
  "https://www.realtravelguides.com/post/from-venice-to-rimini-by-rail-a-coastal-escape-via-ravenna-cesenatico",
];
for (const url of listingUrls) {
  const res = await fetch(url, { redirect: "manual" });
  const html = await res.text();
  console.log(
    JSON.stringify({
      url,
      status: res.status,
      retiredSlug: html.includes(
        "summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train"
      ),
      retiredTitle: html.includes("Summer Festivals in Tuscany"),
    })
  );
}

const untouched = [
  [
    "europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027",
    "Europe by Train: 10 Exciting Rail Journeys to Look Forward to in 2027",
  ],
  [
    "munich-to-milan-and-rome-by-frecciarossa",
    "Munich to Milan and Rome by Frecciarossa: Italy's New Direct Alpine Trains for 2027",
  ],
  [
    "5-easy-day-trips-from-bordeaux-by-trainwine-villages-atlantic-air-medieval-streets",
    "5 Easy Day Trips from Bordeaux by Train: Wine Villages, Atlantic Air & Medieval Streets",
  ],
];
for (const [slug, title] of untouched) {
  const res = await fetch(`https://www.realtravelguides.com/post/${slug}`, {
    redirect: "manual",
  });
  const html = decode(await res.text());
  console.log(
    JSON.stringify({
      slug,
      status: res.status,
      titlePresent: html.includes(title),
    })
  );
}

if (failed) process.exitCode = 2;
