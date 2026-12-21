const checks = [
  {
    slug: "48-hours-in-florence-this-autumn",
    newTitle: "48 Hours in Florence: Renaissance Masterpieces, Hidden Courtyards and the Art of Avoiding the Crowds",
    oldTitle: "48 Hours in Florence This Autumn: Renaissance Masterpieces, Hidden Courtyards and the Art of Avoiding the Crowds",
  },
  {
    slug: "le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring",
    newTitle: "Le Puy-en-Velay by Train: A Wild, Spiritual Escape",
    oldTitle: "Le Puy-en-Velay by Train: A Wild, Spiritual Escape this Autumn",
  },
  {
    slug: "sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train",
    newTitle: "Sorrento Weekend: How to Plan the Perfect Coastal Escape by Train",
    oldTitle: "Sorrento Weekend Spring 2026 – How to Plan the Perfect Coastal Escape by Train",
  },
  {
    slug: "best-wineries-to-visit-by-train-and-balloon-in-tuscany-this-autumn",
    newTitle: "Best Tuscan Wineries to Visit by Train",
    oldTitle: "Best Tuscan Wineries to Visit by Train this autumn",
  },
  {
    slug: "secret-corners-of-florence-where-to-escape-the-crowds-this-summer",
    newTitle: "Secret Corners of Florence to Discover",
    oldTitle: "Secret Corners of Florence to discover this Autumn!",
  },
];

for (const check of checks) {
  const url = `https://www.realtravelguides.com/post/${check.slug}`;
  const res = await fetch(url, { redirect: "manual" });
  const html = await res.text();
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || "";
  console.log(
    JSON.stringify({
      slug: check.slug,
      status: res.status,
      cache: res.headers.get("x-vercel-cache"),
      age: res.headers.get("age"),
      h1,
      oldTitlePresent: html.includes(check.oldTitle),
      newTitleExactH1: h1 === check.newTitle,
    })
  );
}
