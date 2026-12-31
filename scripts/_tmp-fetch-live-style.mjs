const urls = [
  "https://www.realtravelguides.com/post/europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027",
  "https://www.realtravelguides.com/post/europes-most-magical-christmas-markets-to-visit-by-train",
  "https://www.realtravelguides.com/post/munich-to-milan-and-rome-by-frecciarossa",
  "https://www.realtravelguides.com/sitemap.xml",
  "https://www.realtravelguides.com/post/london-to-san-sebastian-and-bilbao-by-train",
];

for (const url of urls) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      accept: "text/html,application/xml",
    },
    redirect: "follow",
  });
  const text = await response.text();
  console.log(`\n=== ${url}`);
  console.log(`status=${response.status} cache=${response.headers.get("x-vercel-cache")} age=${response.headers.get("age")} ctype=${response.headers.get("content-type")}`);
  if (url.endsWith("sitemap.xml")) {
    console.log(`sitemapHasYearEnd=${text.includes("europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027")}`);
    console.log(`sitemapHasNew=${text.includes("london-to-san-sebastian-and-bilbao-by-train")}`);
    continue;
  }
  const title = (text.match(/<title>([^<]*)<\/title>/i) || [])[1] || "";
  console.log(`title=${title}`);
  const og = (text.match(/property="og:image" content="([^"]+)"/i) || [])[1] || "";
  console.log(`og:image=${og}`);
  const desc = (text.match(/name="description" content="([^"]+)"/i) || [])[1] || "";
  console.log(`description=${desc}`);
  const coverMatch = text.match(/src="([^"]*images\/blog[^"]+)"/) || text.match(/\/_next\/image\?url=([^"&]+)/);
  console.log(`firstImage=${coverMatch ? coverMatch[1] : ""}`);
  console.log(`h2count=${(text.match(/<h2\b/gi) || []).length} figure=${(text.match(/<figure\b/gi) || []).length}`);
  console.log(`hasBooksFrance=${text.includes("/books#touring-france-by-train")}`);
  console.log(`hasBooksSpain=${text.includes("/books#touring-spain-by-train")}`);
}
