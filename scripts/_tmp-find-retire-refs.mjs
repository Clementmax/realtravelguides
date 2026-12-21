const RETIRE = "summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train";
const TITLE = "Summer Festivals in Tuscany";

const sitemapRes = await fetch("https://www.realtravelguides.com/sitemap.xml");
const sitemap = await sitemapRes.text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log("sitemap status", sitemapRes.status, "count", urls.length);

const extra = [
  "https://www.realtravelguides.com/",
  "https://www.realtravelguides.com/journeysbyrail",
  "https://www.realtravelguides.com/journeysbyrail/categories/italy",
  "https://www.realtravelguides.com/journeysbyrail/categories/culture",
];

const pages = [...new Set([...urls, ...extra])];
const hits = [];

for (const url of pages) {
  const res = await fetch(url, { redirect: "manual" });
  const html = await res.text();
  const slugHit = html.includes(RETIRE);
  const titleHit = html.includes(TITLE);
  if (slugHit || titleHit) {
    hits.push({ url, status: res.status, slugHit, titleHit });
  }
}

console.log("LIVE HITS", hits.length);
for (const hit of hits) console.log(JSON.stringify(hit));
