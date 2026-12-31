import { writeFileSync } from "node:fs";

const slug = "london-to-san-sebastian-and-bilbao-by-train";
const title = "London to San Sebastián and Bilbao by Train: A Basque Country Adventure";
const excerpt =
  "How to travel from London to San Sebastián and Bilbao by train: times, fares, where to stay and eat, scenic stops and a 10-night Basque Country itinerary.";
const article = `https://www.realtravelguides.com/post/${slug}`;
const out =
  "C:\\Users\\carol\\.grok\\agent-host-daemon\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\basque\\live-article.html";

async function once(label, url) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      accept: "text/html,application/xml",
    },
    redirect: "follow",
  });
  const html = await response.text();
  console.log(
    `${label} status=${response.status} title=${html.includes(title)} cache=${response.headers.get("x-vercel-cache")} age=${response.headers.get("age")}`
  );
  return { status: response.status, html, headers: response.headers };
}

let success = null;
for (let i = 1; i <= 8; i += 1) {
  const result = await once(`try${i}`, article);
  if (result.status === 200 && result.html.includes(title)) {
    success = result;
    break;
  }
  await new Promise((resolve) => setTimeout(resolve, 4000));
}

if (!success) {
  console.log("NO_STABLE_200");
  process.exit(0);
}

writeFileSync(out, success.html, "utf8");
const html = success.html;
console.log(`TITLE_TAG ${(html.match(/<title>([^<]*)<\/title>/i) || [])[1] || ""}`);
console.log(`DESC ${(html.match(/name="description" content="([^"]+)"/i) || [])[1] || ""}`);
console.log(`OG ${(html.match(/property="og:image" content="([^"]+)"/i) || [])[1] || ""}`);
console.log(`EXCERPT_IN_HTML ${html.includes(excerpt) || html.includes(excerpt.slice(0, 80))}`);
for (const cat of ["france", "spain", "scenicroutes", "italy", "switzerland"]) {
  console.log(`CAT ${cat} ${html.includes(`/journeysbyrail/categories/${cat}`) ? "yes" : "no"}`);
}
const cover =
  "https://orjsrwlemsxjyexqbfqo.supabase.co/storage/v1/object/public/post-images/london-to-san-sebastian-and-bilbao-by-train.jpg";
console.log(`COVER ${html.includes(cover) || html.includes(encodeURIComponent(cover))}`);
const bodyFiles = [
  "eurostar-high-speed-train.webp",
  "gare-montparnasse-paris.webp",
  "basque-harbour-church-tower.webp",
  "bayonne-rivers-aerial.webp",
  "saint-jean-de-luz-harbour.webp",
  "peine-del-viento-san-sebastian.webp",
  "la-concha-bay-san-sebastian.webp",
  "bilbao-river-footbridge.webp",
  "zumaia-flysch-cliffs.webp",
  "guggenheim-bilbao-dusk.webp",
  "basque-coast-cliffs.webp",
];
for (const file of bodyFiles) {
  const path = `content/${slug}/${file}`;
  const plain = html.includes(path);
  const encoded = html.includes(encodeURIComponent(path));
  console.log(`IMG ${file} plain=${plain} encoded=${encoded}`);
}
console.log(`NEXT_IMAGE_COUNT ${(html.match(/\/_next\/image/g) || []).length}`);
console.log(`H2 ${(html.match(/<h2\b/gi) || []).length}`);
console.log(`FIGURE ${(html.match(/<figure\b/gi) || []).length}`);

const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
console.log("ARTICLE_HREFS");
for (const href of [...new Set(hrefs)]) {
  if (
    href.startsWith("http") ||
    href.startsWith("/books") ||
    href.startsWith("/post/")
  ) {
    console.log(`  ${href}`);
  }
}

const sitemap = await fetch("https://www.realtravelguides.com/sitemap.xml", {
  headers: { "user-agent": "Mozilla/5.0", accept: "application/xml" },
});
const sitemapXml = await sitemap.text();
console.log(`SITEMAP status=${sitemap.status} cache=${sitemap.headers.get("x-vercel-cache")} hasSlug=${sitemapXml.includes(slug)}`);

const home = await fetch("https://www.realtravelguides.com/", {
  headers: { "user-agent": "Mozilla/5.0", accept: "text/html" },
});
const homeHtml = await home.text();
console.log(`HOME status=${home.status} hasSlug=${homeHtml.includes(slug)} hasTitle=${homeHtml.includes(title)}`);

const imageUrls = [
  cover,
  ...bodyFiles.map(
    (file) =>
      `https://orjsrwlemsxjyexqbfqo.supabase.co/storage/v1/object/public/post-images/content/${slug}/${file}`
  ),
];
for (const url of imageUrls) {
  const response = await fetch(url, { method: "HEAD" });
  console.log(`FILE ${response.status} ${response.headers.get("content-type")} ${response.headers.get("content-length")} ${url.split("/").pop()}`);
}
