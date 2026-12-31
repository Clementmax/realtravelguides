const urls = [
  "https://www.sncf-connect.com",
  "https://www.sncf-connect.com/",
  "https://www.sncf-connect.com/en-en/",
  "https://www.hotelarbaso.com",
  "https://hotelarbaso.com",
  "https://www.hotelarbaso.com/",
  "https://www.narru.es",
  "https://narru.es",
  "https://www.narru.es/",
  "http://www.hotelarbaso.com",
  "http://www.narru.es",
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
    const snippet = (await response.text()).slice(0, 80).replace(/\s+/g, " ");
    console.log(`OKISH\t${response.status}\t${url}\t->\t${response.url}\t${snippet}`);
  } catch (error) {
    console.log(`FAIL\t0\t${url}\t${error.cause?.code || error.message}`);
  }
}
