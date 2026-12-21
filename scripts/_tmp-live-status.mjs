const urls = [
  "https://www.realtravelguides.com/post/summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train",
  "https://www.realtravelguides.com/post/le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring",
  "https://www.realtravelguides.com/post/truffle-season-in-italy-white-vs-black-where-to-hunt-taste-in-2025",
  "https://www.realtravelguides.com/sitemap.xml",
];
for (const url of urls) {
  const res = await fetch(url, { redirect: "manual" });
  const text = await res.text();
  console.log(res.status, url);
  if (url.includes("summer-festivals") || url.includes("truffle-season")) {
    console.log("  body snippet", JSON.stringify(text.slice(0, 180)));
    console.log("  x-robots", res.headers.get("x-robots-tag"));
  }
  if (url.includes("le-puy")) {
    console.log("  has new title", text.includes("Le Puy-en-Velay by Train: A Wild, Spiritual Escape"));
    console.log("  has old this Autumn title", text.includes("A Wild, Spiritual Escape this Autumn"));
  }
  if (url.includes("sitemap")) {
    const count = [...text.matchAll(/<loc>/g)].length;
    console.log("  sitemap count", count);
    console.log("  has retired", text.includes("summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train"));
  }
}
