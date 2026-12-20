const slug = "europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027";
const article = `https://www.realtravelguides.com/post/${slug}`;
const pages = [
  article,
  "https://www.realtravelguides.com/",
  "https://www.realtravelguides.com/journeysbyrail",
  "https://www.realtravelguides.com/journeysbyrail/categories/france",
  "https://www.realtravelguides.com/journeysbyrail/categories/italy",
  "https://www.realtravelguides.com/journeysbyrail/categories/switzerland",
  "https://www.realtravelguides.com/journeysbyrail/categories/scenicroutes",
  "https://www.realtravelguides.com/journeysbyrail/categories/spain",
];

async function get(url) {
  const response = await fetch(url, {
    redirect: "follow",
    headers: { "user-agent": "Mozilla/5.0", accept: "text/html" },
  });
  const html = await response.text();
  return { url, status: response.status, html };
}

for (const url of pages) {
  const { status, html } = await get(url);
  const hasSlug = html.includes(slug);
  const hasTitle = html.includes("Europe by Train: 10 Exciting Rail Journeys to Look Forward to in 2027");
  console.log(`${status}\t${hasSlug ? "SLUG" : "no-slug"}\t${hasTitle ? "TITLE" : "no-title"}\t${url}`);
}

const live = await get(article);
console.log(`ARTICLE_STATUS ${live.status}`);
if (live.status === 200) {
  const title = (live.html.match(/<title>([^<]*)<\/title>/i) || [])[1] || "";
  const h1 = ((live.html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || "").replace(/<[^>]+>/g, "");
  console.log(`TITLE ${title}`);
  console.log(`H1 ${h1}`);
  for (const cat of ["scenicroutes", "france", "italy", "switzerland", "spain", "culture"]) {
    console.log(`CAT ${cat} ${live.html.includes(`/journeysbyrail/categories/${cat}`) ? "yes" : "no"}`);
  }
  const cover = `/images/blog/${slug}/alpine-red-train-valley.jpg`;
  console.log(`COVER_PRESENT ${live.html.includes(cover) || live.html.includes(encodeURIComponent(cover))}`);
  const bodyFiles = [
    "frecciarossa-tunnel.jpg",
    "coastal-train-clifftop-village.jpg",
    "aerial-beach-umbrellas.jpg",
    "riverside-cathedral-spires.jpg",
    "eiffel-tower-seine.jpg",
    "gothic-cathedral-town-square.jpg",
    "lakeside-town-bell-tower.jpg",
    "riverside-city-dusk.jpg",
    "cathedral-city-skyline.jpg",
    "historic-square-sunset.jpg",
    "ornate-casino-fountain.jpg",
    "sleeping-car-attendant.jpg",
  ];
  for (const file of bodyFiles) {
    const path = `/images/blog/${slug}/${file}`;
    const plain = live.html.includes(path);
    const encoded = live.html.includes(encodeURIComponent(path));
    const next = live.html.includes("/_next/image") && (plain || encoded);
    console.log(`IMG ${file} plain=${plain} encoded=${encoded} next=${next}`);
  }
  const hrefs = [...live.html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  const interesting = hrefs.filter(
    (href) =>
      href.includes("http") ||
      href.startsWith("/books") ||
      href.startsWith("/post/")
  );
  console.log("LINKS");
  for (const href of [...new Set(interesting)]) console.log(`  ${href}`);
  console.log(`SPAIN_BOOK ${live.html.includes("touring-spain") ? "FOUND" : "absent"}`);
  console.log(`SPAIN_CAT ${live.html.includes("/journeysbyrail/categories/spain") ? "FOUND" : "absent"}`);
}

const coverUrl = `https://www.realtravelguides.com/images/blog/${slug}/alpine-red-train-valley.jpg`;
const head = await fetch(coverUrl, { method: "HEAD" });
console.log(`COVER_HEAD ${head.status} type=${head.headers.get("content-type")} bytes=${head.headers.get("content-length")}`);
