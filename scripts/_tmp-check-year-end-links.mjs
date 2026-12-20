const urls = [
  "https://www.trenitalia.com",
  "https://www.trenitalia.com/",
  "https://www.bahn.de",
  "https://www.oebb.at/en",
  "https://www.sbb.ch/en",
  "https://www.parconazionale5terre.it",
  "https://www.myswitzerland.com",
  "https://www.bolognawelcome.com",
  "https://www.sncf-connect.com",
  "https://www.belgiantrain.be",
  "https://www.eurostar.com",
  "https://govolta.eu",
  "https://www.nsinternational.com/en/trains/govolta",
  "https://www.europeansleeper.com",
  "https://europeansleeper.com/milan",
  "https://www.nightjet.com/en",
  "https://www.berninaexpress.ch",
  "https://www.glacierexpress.ch",
  "https://www.visitantwerpen.be",
  "https://kmska.be/en",
  "https://mas.be/en",
  "https://noxmobility.com",
  "https://www.belmond.com/en/trains/europe/venice-simplon-orient-express/journeys/paris-to-monaco",
  "https://www.ter.sncf.com/sud-provence-alpes-cote-d-azur",
  "https://www.tgv-lyria.com",
  "https://www.renfe.com",
  "https://iryo.eu",
  "https://www.ouigo.com/es",
  "https://www.interrail.eu",
  "https://www.eurail.com",
  "https://mybook.to/FranceAuFilDesRails",
  "https://www.realtravelguides.com/books",
  "https://mybook.to/RealTravelGuidesBooks",
  "https://www.realtravelguides.com/post/munich-to-milan-and-rome-by-frecciarossa",
  "https://www.realtravelguides.com/books#touring-france-by-train",
  "https://www.realtravelguides.com/books#touring-italy-by-train",
  "https://www.realtravelguides.com/books#touring-switzerland-by-train",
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
