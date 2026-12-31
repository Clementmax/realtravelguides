const urls = [
  "https://www.realtravelguides.com/post/a-summer-weekend-in-paris-by-train-how-to-experience-the-city-like-a-local",
  "https://www.realtravelguides.com/post/madrid-to-bordeaux-by-train-5-days-across-spain-and-france",
  "https://www.realtravelguides.com/post/london-to-madrid-by-train-five-days-across-europe-without-flying",
  "https://www.realtravelguides.com/post/bilbao-to-santiago-de-compostela-by-train-spain-s-most-underrated-rail-journey",
  "https://www.realtravelguides.com/post/the-perfect-weekend-in-bordeaux-by-train-wine-riverfront-walks-and-historic-charm",
  "https://www.realtravelguides.com/post/crossing-spain-by-train-from-barcelona-to-san-sebastian",
  "https://www.realtravelguides.com/books",
  "https://www.realtravelguides.com/books#touring-spain-by-train",
  "https://www.realtravelguides.com/books#touring-france-by-train",
  "https://www.realtravelguides.com/journeysbyrail/categories/france",
  "https://www.realtravelguides.com/journeysbyrail/categories/spain",
  "https://www.realtravelguides.com/journeysbyrail/categories/scenicroutes",
  "https://www.realtravelguides.com/sitemap.xml",
  "https://www.realtravelguides.com/post/london-to-san-sebastian-and-bilbao-by-train",
];

const slug = "london-to-san-sebastian-and-bilbao-by-train";
for (const url of urls) {
  const response = await fetch(url, {
    headers: { "user-agent": "Mozilla/5.0", accept: "text/html,application/xml" },
    redirect: "follow",
  });
  const text = await response.text();
  console.log(
    `${response.status}\t${url}\tfinal=${response.url}\thasNew=${text.includes(slug)}\tcache=${response.headers.get("x-vercel-cache")}`
  );
}
