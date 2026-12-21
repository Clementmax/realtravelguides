const url =
  "https://www.realtravelguides.com/post/le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring";
const res = await fetch(url, { redirect: "manual", headers: { "cache-control": "no-cache" } });
const html = await res.text();
console.log("status", res.status);
console.log("cache", res.headers.get("x-vercel-cache"), res.headers.get("age"), res.headers.get("cache-control"));
const needles = [
  "A Wild, Spiritual Escape this Autumn",
  "A Wild, Spiritual Escape",
  "this Autumn",
  "in Autumn",
];
for (const n of needles) {
  let i = 0;
  let count = 0;
  while ((i = html.indexOf(n, i)) !== -1) {
    count += 1;
    console.log("HIT", JSON.stringify(n), JSON.stringify(html.slice(Math.max(0, i - 80), i + n.length + 80)));
    i += n.length;
  }
  console.log("COUNT", n, count);
}
