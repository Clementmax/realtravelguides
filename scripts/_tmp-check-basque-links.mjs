const urls = [
  "https://www.eurostar.com",
  "https://www.sncf-connect.com",
  "https://www.euskotren.eus",
  "https://www.hotelarbaso.com",
  "https://www.narru.es",
  "https://www.taykohotels.com",
  "https://www.realtravelguides.com/books",
  "https://www.realtravelguides.com/books#touring-spain-by-train",
  "https://www.realtravelguides.com/books#touring-france-by-train",
  "https://mybook.to/RealTravelGuidesBooks",
];

async function check(url) {
  const headers = {
    "user-agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  };
  for (const method of ["HEAD", "GET"]) {
    try {
      const response = await fetch(url, {
        method,
        redirect: "follow",
        headers,
      });
      const finalUrl = response.url;
      const status = response.status;
      if (status >= 200 && status < 400) {
        return { url, method, status, finalUrl, ok: true };
      }
      if (method === "GET") {
        return { url, method, status, finalUrl, ok: false };
      }
    } catch (error) {
      if (method === "GET") {
        return { url, method, status: 0, finalUrl: "", ok: false, error: error.message };
      }
    }
  }
  return { url, method: "GET", status: 0, finalUrl: "", ok: false };
}

for (const url of urls) {
  const result = await check(url);
  const mark = result.ok ? "OK" : "FAIL";
  console.log(
    `${mark}\t${result.status}\t${result.method}\t${url}\t->\t${result.finalUrl}${result.error ? `\t${result.error}` : ""}`
  );
}

const books = await fetch("https://www.realtravelguides.com/books", {
  headers: {
    "user-agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  },
});
const html = await books.text();
console.log(`BOOKS_STATUS ${books.status}`);
console.log(`ANCHOR_SPAIN ${html.includes('id="touring-spain-by-train"')}`);
console.log(`ANCHOR_FRANCE ${html.includes('id="touring-france-by-train"')}`);
