import { readFileSync } from "node:fs";

const html = readFileSync(
  "C:\\Users\\carol\\.grok\\agent-host-daemon\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\basque\\live-article.html",
  "utf8"
);

const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
console.log(`imgTags=${imgs.length}`);
for (const img of imgs) {
  const src = (img.match(/\ssrc="([^"]+)"/) || [])[1] || "";
  const alt = (img.match(/\salt="([^"]*)"/) || [])[1] || "";
  if (!/san-sebastian|bilbao|eurostar|montparnasse|bayonne|luz|zumaia|guggenheim|flysch|concha|harbour|coast|footbridge|chillida|basque/i.test(`${src} ${alt} ${decodeURIComponent(src)}`)) {
    continue;
  }
  console.log(`ALT ${alt.slice(0, 70)}`);
  console.log(`SRC ${src.slice(0, 220)}`);
}

const nextUrls = [...html.matchAll(/\/_next\/image\?url=([^"&]+)/g)].map((m) =>
  decodeURIComponent(m[1])
);
const unique = [...new Set(nextUrls)].filter((url) =>
  url.includes("london-to-san-sebastian-and-bilbao-by-train")
);
console.log(`NEXT_UNIQUE ${unique.length}`);
for (const url of unique) {
  const full = `https://www.realtravelguides.com/_next/image?url=${encodeURIComponent(url)}&w=1280&q=75`;
  const response = await fetch(full, { method: "GET" });
  console.log(
    `${response.status}\t${response.headers.get("content-type")}\t${response.headers.get("content-length")}\t${url.split("/").pop()}`
  );
}
