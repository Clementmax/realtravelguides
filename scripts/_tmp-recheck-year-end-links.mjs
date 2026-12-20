const urls = [
  "https://www.sncf-connect.com",
  "https://www.belgiantrain.be",
  "https://www.belgiantrain.be/en",
  "https://www.europeansleeper.com",
  "https://www.europeansleeper.com/",
  "https://europeansleeper.com",
  "https://europeansleeper.com/milan",
  "https://www.europeansleeper.com/milan",
  "https://www.visitantwerpen.be",
  "https://visit.antwerpen.be/",
  "https://www.ter.sncf.com/sud-provence-alpes-cote-d-azur",
  "https://www.sncf-connect.com/en-en/",
  "https://iryo.eu",
  "https://www.iryo.eu",
];

const headers = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "accept-language": "en-GB,en;q=0.9",
};

for (const url of urls) {
  try {
    const response = await fetch(url, { method: "GET", redirect: "follow", headers });
    const snippet = (await response.text()).slice(0, 180).replace(/\s+/g, " ");
    console.log(
      `${response.status}\t${url}\t->\t${response.url}\t${snippet}`
    );
  } catch (error) {
    console.log(`ERR\t${url}\t${error.cause?.code || error.message}`);
  }
}
