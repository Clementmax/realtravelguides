import { writeFileSync } from "node:fs";

const slug = "europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027";
const title = "Europe by Train: 10 Exciting Rail Journeys to Look Forward to in 2027";
const article = `https://www.realtravelguides.com/post/${slug}`;
const out =
  "C:\\Users\\carol\\AppData\\Local\\Cursor\\AgentStores\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\year-end\\live-article.html";

async function once(label) {
  const response = await fetch(article, {
    headers: {
      "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      accept: "text/html",
    },
  });
  const html = await response.text();
  console.log(
    `${label} status=${response.status} title=${html.includes(title)} cache=${response.headers.get("x-vercel-cache")} age=${response.headers.get("age")}`
  );
  return { status: response.status, html };
}

let success = null;
for (let i = 1; i <= 8; i += 1) {
  const result = await once(`try${i}`);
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
for (const cat of ["scenicroutes", "france", "italy", "switzerland", "spain", "culture"]) {
  console.log(`CAT ${cat} ${html.includes(`/journeysbyrail/categories/${cat}`) ? "yes" : "no"}`);
}
const cover = `/images/blog/${slug}/alpine-red-train-valley.jpg`;
console.log(`COVER ${html.includes(cover) || html.includes(encodeURIComponent(cover))}`);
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
  const plain = html.includes(`src="${path}"`) || html.includes(path);
  const encoded = html.includes(encodeURIComponent(path));
  const next = html.includes("/_next/image") && encoded;
  console.log(`IMG ${file} plain=${plain} encoded=${encoded} next=${next}`);
}
const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
console.log("HREFS");
for (const href of [...new Set(hrefs)]) {
  if (
    href.startsWith("http") ||
    href.startsWith("/books") ||
    href.startsWith("/post/")
  ) {
    console.log(`  ${href}`);
  }
}
console.log(`SPAIN_BOOK ${html.includes("touring-spain")}`);
console.log(`SPAIN_CAT ${html.includes("/journeysbyrail/categories/spain")}`);
console.log(`NEXT_IMAGE_COUNT ${(html.match(/\/_next\/image/g) || []).length}`);
console.log(`PLAIN_BODY_IMG ${(html.match(/src="\/images\/blog\/europe-by-train/g) || []).length}`);
