/**
 * Publish the London to San Sebastián and Bilbao article. Not for commit.
 *   node --use-system-ca scripts/_tmp-publish-basque.mjs --dry-run
 *   node --use-system-ca scripts/_tmp-publish-basque.mjs
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { inflateRawSync } from "node:zlib";
import sharp from "sharp";

dotenv.config({ path: ".env.local" });

const DRY_RUN = process.argv.includes("--dry-run");
const DOC =
  "C:\\Users\\carol\\OneDrive\\KPI\\REAL TRAVEL GUIDES\\BLOG CONTENT\\London to San Sebastián and Bilbao by Train.docx";
const PREVIEW =
  "C:\\Users\\carol\\.grok\\agent-host-daemon\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\basque\\body.html";
const LOCAL_DIR =
  "C:\\Users\\carol\\.grok\\agent-host-daemon\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\basque\\resized";

const SLUG = "london-to-san-sebastian-and-bilbao-by-train";
const TITLE = "London to San Sebastián and Bilbao by Train: A Basque Country Adventure";
const EXCERPT =
  "How to travel from London to San Sebastián and Bilbao by train: times, fares, where to stay and eat, scenic stops and a 10-night Basque Country itinerary.";
const CATEGORIES = ["france", "spain", "scenicroutes"];
const PLACES = [
  "paris",
  "bordeaux",
  "bayonne",
  "biarritz",
  "saint-jean-de-luz",
  "hendaye",
  "san-sebastian",
  "zumaia",
  "bilbao",
  "madrid",
  "santander",
  "asturias",
];
const NEW_PLACES = new Set([
  "bayonne",
  "biarritz",
  "saint-jean-de-luz",
  "hendaye",
  "zumaia",
]);
const BUCKET = "post-images";

const H2 = new Set([
  "From London to Spain in a Single Day",
  "Take the Scenic Route: Discover the French Basque Country",
  "San Sebastián: Spain's Capital of Good Food",
  "San Sebastián to Bilbao: Northern Spain's Lesser-Known Scenic Railway",
  "Bilbao: From Industrial City to Cultural Capital",
  "Beyond Bilbao: Explore the Basque Coast by Train",
  "A Suggested 10-Night Rail Adventure",
  "When Is the Best Time to Visit?",
  "Discover More of Spain and France by Train",
]);

const H3 = new Set([
  "Step 1: London to Paris by Eurostar",
  "Step 2: Paris to Hendaye by TGV",
  "Step 3: Hendaye to San Sebastián by Euskotren",
  "London to San Sebastián: An Example Timetable",
  "How much does it cost?",
  "Discover the art of pintxos",
  "Where to stay",
  "Where to eat",
  "An unexpected stop along the way: Zumaia",
]);

const TIMETABLE_HEADERS = new Set(["Journey", "Local time"]);

const PHOTOS = [
  {
    media: "media/image1.jpeg",
    file: "san-sebastian-surfer-sunset.jpg",
    cover: true,
    alt: "A surfer carrying a board along a golden beach beneath a hilltop statue at sunset",
  },
  {
    media: "media/image2.jpeg",
    file: "eurostar-high-speed-train.webp",
    cover: false,
    alt: "A blue and yellow Eurostar high-speed train racing along tracks through blurred countryside",
  },
  {
    media: "media/image3.jpeg",
    file: "gare-montparnasse-paris.webp",
    cover: false,
    alt: "The glass facade of Gare Montparnasse in Paris with the station name and SNCF logo",
  },
  {
    media: "media/image4.jpeg",
    file: "basque-harbour-church-tower.webp",
    cover: false,
    alt: "Sailboats moored in a harbour below a church tower, stone buildings and wooded hills",
  },
  {
    media: "media/image5.jpeg",
    file: "bayonne-rivers-aerial.webp",
    cover: false,
    alt: "An aerial view of Bayonne where two rivers meet, with red-tiled roofs and a stone bridge",
  },
  {
    media: "media/image6.jpeg",
    file: "saint-jean-de-luz-harbour.webp",
    cover: false,
    alt: "Colourful Basque houses and fishing boats around a sheltered harbour with a church tower",
  },
  {
    media: "media/image7.jpeg",
    file: "peine-del-viento-san-sebastian.webp",
    cover: false,
    alt: "Eduardo Chillida's rusted steel sculpture on rocks as waves crash along the coast",
  },
  {
    media: "media/image8.jpeg",
    file: "la-concha-bay-san-sebastian.webp",
    cover: false,
    alt: "An aerial view of San Sebastián's La Concha bay, beaches, boats and green headlands",
  },
  {
    media: "media/image9.jpeg",
    file: "bilbao-river-footbridge.webp",
    cover: false,
    alt: "A white arched footbridge crossing the river between colourful buildings in Bilbao",
  },
  {
    media: "media/image10.jpeg",
    file: "zumaia-flysch-cliffs.webp",
    cover: false,
    alt: "Layered Flysch cliffs running into the Atlantic beneath a pink evening sky",
  },
  {
    media: "media/image11.jpeg",
    file: "guggenheim-bilbao-dusk.webp",
    cover: false,
    alt: "The titanium curves of the Guggenheim Museum Bilbao reflected in the river at dusk",
  },
  {
    media: "media/image12.jpeg",
    file: "basque-coast-cliffs.webp",
    cover: false,
    alt: "A grassy clifftop with yellow wildflowers above turquoise Atlantic waves and distant headlands",
  },
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wordCount(value) {
  return String(value).trim().split(/\s+/).filter(Boolean).length;
}

function decodeXml(value) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");
}

function unzipDocx(buffer) {
  const files = {};
  let offset = 0;
  while (offset + 30 < buffer.length) {
    if (buffer.readUInt32LE(offset) !== 0x04034b50) break;
    const method = buffer.readUInt16LE(offset + 8);
    const compressed = buffer.readUInt32LE(offset + 18);
    const nameLen = buffer.readUInt16LE(offset + 26);
    const extraLen = buffer.readUInt16LE(offset + 28);
    const name = buffer.slice(offset + 30, offset + 30 + nameLen).toString("utf8");
    const dataStart = offset + 30 + nameLen + extraLen;
    const data = buffer.slice(dataStart, dataStart + compressed);
    if (name && !name.endsWith("/")) files[name] = method === 0 ? data : inflateRawSync(data);
    offset = dataStart + compressed;
  }
  return files;
}

function runsOf(xml, href = null) {
  return [...xml.matchAll(/<w:r[ >][\s\S]*?<\/w:r>/g)].map((match) => {
    const run = match[0];
    const props = (run.match(/<w:rPr>[\s\S]*?<\/w:rPr>/) || [""])[0];
    const bold =
      /<w:b\/>|<w:b w:val="(1|true|on)"\/>/.test(props) &&
      !/<w:b w:val="(0|false|off)"\/>/.test(props);
    const text = [
      ...run.replace(/<w:br\b[^>]*\/?>/g, "\n").matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g),
    ]
      .map((part) => decodeXml(part[1]))
      .join("");
    return { bold, href, text };
  });
}

function readDocx(docxPath) {
  const unzip = unzipDocx(readFileSync(docxPath));
  const xml = unzip["word/document.xml"].toString("utf8");
  const rels = unzip["word/_rels/document.xml.rels"].toString("utf8");
  const relMap = {};
  for (const match of rels.matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g)) {
    relMap[match[1]] = decodeXml(match[2]);
  }
  const body = xml.match(/<w:body[\s\S]*<\/w:body>/)[0];
  const paragraphs = [];
  for (const block of body.split(/<w:p[ >]/).slice(1)) {
    const images = [...block.matchAll(/r:embed="([^"]+)"/g)].map(
      (match) => relMap[match[1]] || match[1]
    );
    const runs = [];
    const pattern = /<w:hyperlink[^>]*r:id="([^"]+)"[^>]*>([\s\S]*?)<\/w:hyperlink>/g;
    let last = 0;
    for (const match of block.matchAll(pattern)) {
      runs.push(...runsOf(block.slice(last, match.index)));
      runs.push(...runsOf(match[2], relMap[match[1]] || match[1]));
      last = match.index + match[0].length;
    }
    runs.push(...runsOf(block.slice(last)));
    const text = runs
      .map((run) => run.text)
      .join("")
      .replace(/\s+/g, " ")
      .trim();
    if (!text && !images.length) continue;
    paragraphs.push({ runs, text, images });
  }
  return { paragraphs, unzip };
}

function collapse(value) {
  return value.replace(/\s+/g, " ").trim();
}

function isInternal(href) {
  return href.startsWith("/") || href.startsWith("https://www.realtravelguides.com/");
}

function anchor(href, label) {
  const visible = label === href || label === `${href}/` ? href : label;
  const safeHref = escapeHtml(href);
  const safeLabel = escapeHtml(visible);
  if (href.startsWith("/post/") || href.startsWith("https://www.realtravelguides.com/post/")) {
    const pathHref = href.replace("https://www.realtravelguides.com", "");
    return `<a href="${escapeHtml(pathHref)}">${safeLabel}</a>`;
  }
  if (href.startsWith("/books")) {
    return `<a href="${safeHref}">${safeLabel}</a>`;
  }
  return `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">${safeLabel}</a>`;
}

function renderRich(runs) {
  const segments = [];
  for (const run of runs) {
    const text = run.text.replace(/\n+/g, " ");
    if (!text) continue;
    const prev = segments[segments.length - 1];
    const href = run.href || null;
    if (prev && prev.bold === Boolean(run.bold) && prev.href === href) prev.text += text;
    else segments.push({ bold: Boolean(run.bold), href, text });
  }
  const html = segments
    .map((seg) => {
      if (seg.href) {
        const label = collapse(seg.text);
        return anchor(seg.href, label || collapse(seg.text));
      }
      const text = escapeHtml(seg.text);
      if (!seg.bold || !seg.text.trim()) return text;
      const lead = text.match(/^\s*/)[0];
      const tail = text.match(/\s*$/)[0];
      return `${lead}<strong>${text.trim()}</strong>${tail}`;
    })
    .join("");
  return html.replace(/[ \t]{2,}/g, " ").replace(/\s+/g, " ").trim();
}

function publicUrl(storagePath) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  if (!base) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
  return `${base}/storage/v1/object/public/${BUCKET}/${storagePath}`;
}

function storagePathFor(photo) {
  if (photo.cover) return `${SLUG}.jpg`;
  return `content/${SLUG}/${photo.file}`;
}

function figure(photo, saved) {
  const image = saved.find((item) => item.file === photo.file);
  if (!image) throw new Error(`Missing saved image ${photo.file}`);
  return `<figure><img src="${escapeHtml(image.url)}" alt="${escapeHtml(photo.alt)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async" /></figure>`;
}

function joinLinks(links) {
  return links
    .map((link, index) => {
      const html = anchor(link.href, link.text);
      if (index === 0) return html;
      if (index === links.length - 1) return ` and ${html}`;
      return `, ${html}`;
    })
    .join("");
}

function bookHtml(text) {
  return text
    .replace(
      "Touring Spain by Train",
      `<a href="/books#touring-spain-by-train"><strong>Touring Spain by Train</strong></a>`
    )
    .replace(
      "Touring France by Train",
      `<a href="/books#touring-france-by-train"><strong>Touring France by Train</strong></a>`
    );
}

function buildBody(paragraphs, saved) {
  const parts = [];
  const seen = new Set();
  let photo = 0;
  let socialOmitted = false;
  let index = 0;
  let booksLinked = false;

  while (index < paragraphs.length) {
    const para = paragraphs[index];
    if (para.text && /^Follow @real_travel_guides\b/.test(para.text)) {
      socialOmitted = true;
      index += 1;
      continue;
    }
    if (para.images.length) {
      if (para.text) throw new Error(`Image paragraph also has text: ${para.text.slice(0, 80)}`);
      for (const target of para.images) {
        const image = PHOTOS[photo];
        photo += 1;
        if (!image) throw new Error(`Unexpected extra image ${target}`);
        if (target !== image.media) {
          throw new Error(`Image order mismatch: expected ${image.media}, found ${target}`);
        }
        if (image.cover) continue;
        parts.push(figure(image, saved));
      }
      index += 1;
      continue;
    }

    const { text } = para;
    if (!text || text === TITLE) {
      index += 1;
      continue;
    }
    if (H2.has(text)) {
      seen.add(text);
      parts.push(`<h2>${escapeHtml(text)}</h2>`);
      index += 1;
      continue;
    }
    if (H3.has(text)) {
      seen.add(text);
      parts.push(`<h3>${escapeHtml(text)}</h3>`);
      index += 1;
      if (text === "London to San Sebastián: An Example Timetable") {
        for (let n = 0; n < 2; n += 1) {
          const header = paragraphs[index];
          if (!header || !TIMETABLE_HEADERS.has(header.text)) {
            throw new Error(`Timetable header mismatch: ${header?.text || "missing"}`);
          }
          index += 1;
        }
        let rows = 0;
        while (paragraphs[index] && !paragraphs[index].text.startsWith("This example illustrates")) {
          const journey = paragraphs[index];
          const time = paragraphs[index + 1];
          if (!journey?.text) throw new Error("Incomplete timetable row");
          if (journey.text === "Transfer to Gare Montparnasse") {
            parts.push(`<p><strong>${escapeHtml(journey.text)}</strong></p>`);
            index += 1;
            rows += 1;
            continue;
          }
          if (!time?.text) throw new Error(`Missing time for ${journey.text}`);
          parts.push(
            `<p><strong>${escapeHtml(journey.text)}.</strong> ${escapeHtml(time.text)}.</p>`
          );
          index += 2;
          rows += 1;
        }
        if (rows !== 7) throw new Error(`Expected 7 timetable rows, found ${rows}`);
      }
      continue;
    }
    if (text === "Train booking websites:") {
      const links = [];
      index += 1;
      while (paragraphs[index]?.runs.some((run) => run.href) && !paragraphs[index].text.startsWith("Instagram:")) {
        const href = paragraphs[index].runs.find((run) => run.href)?.href;
        links.push({ href, text: paragraphs[index].text });
        index += 1;
      }
      if (links.length !== 3) throw new Error(`Expected 3 booking links, found ${links.length}`);
      parts.push(`<p><strong>Train booking websites:</strong> ${joinLinks(links)}.</p>`);
      continue;
    }
    if (text.startsWith("Discover our complete Touring by Train collection")) {
      index += 1;
      const href = paragraphs[index]?.runs.find((run) => run.href)?.href;
      if (!href) throw new Error("Missing collection URL");
      parts.push(
        `<p><strong>Discover our complete Touring by Train collection, including Italy and Switzerland:</strong> ${anchor(href, paragraphs[index].text)}</p>`
      );
      index += 1;
      continue;
    }
    if (text.startsWith("Explore our guides on Amazon:")) {
      const href = para.runs.find((run) => run.href)?.href;
      if (!href) throw new Error("Missing Amazon collection URL");
      parts.push(
        `<p><strong>Explore our guides on Amazon:</strong> ${anchor(href, "https://mybook.to/RealTravelGuidesBooks")}</p>`
      );
      index += 1;
      continue;
    }
    if (text.startsWith("Our Touring Spain by Train and Touring France by Train")) {
      parts.push(`<p>${bookHtml(escapeHtml(text))}</p>`);
      booksLinked = true;
      index += 1;
      continue;
    }
    if (para.runs.some((run) => run.href) && para.runs.every((run) => !run.text.trim() || run.href)) {
      const href = para.runs.find((run) => run.href)?.href;
      parts.push(`<p>${anchor(href, para.text)}</p>`);
      index += 1;
      continue;
    }

    const html = renderRich(para.runs);
    if (!html) throw new Error(`Empty paragraph from: ${text.slice(0, 80)}`);
    parts.push(`<p>${html}</p>`);
    index += 1;
  }

  if (photo !== PHOTOS.length) throw new Error(`Expected ${PHOTOS.length} photographs, matched ${photo}`);
  if (!booksLinked) throw new Error("Book titles were not linked");
  const missing = [...H2, ...H3].filter((heading) => !seen.has(heading));
  if (missing.length) throw new Error(`Unmatched headings:\n${missing.join("\n")}`);
  return { body: parts.join("\n"), socialOmitted };
}

function estimateReadMinutes(html) {
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  return { minutes: Math.max(1, Math.round(words / 200)), words };
}

function assertBody(body, saved) {
  const banned = ["Follow @real_travel_guides", 'href="#"', "touring-italy", "touring-switzerland"];
  for (const marker of banned) {
    if (body.includes(marker)) throw new Error(`Disallowed text in the article: ${marker}`);
  }
  if (body.includes("<h1")) throw new Error("Body contains an H1");
  if (body.includes("<br")) throw new Error("Body contains a line break");
  if (body.includes("<figcaption")) throw new Error("Caption was invented");
  if (/  +/.test(body.replace(/<[^>]+>/g, ""))) throw new Error("Double space in visible text");
  const cover = saved.find((item) => item.role === "cover");
  if (body.includes(cover.url) || body.includes(PHOTOS[0].file)) {
    throw new Error("Cover photograph was repeated in the body");
  }
  const figures = (body.match(/<figure>/g) || []).length;
  if (figures !== 11) throw new Error(`Expected 11 figures, found ${figures}`);
  for (const photo of PHOTOS.filter((item) => !item.cover)) {
    const image = saved.find((item) => item.file === photo.file);
    if (!body.includes(`src="${image.url}"`)) throw new Error(`Missing ${photo.file}`);
    const words = wordCount(photo.alt);
    if (words < 8 || words > 18) throw new Error(`Alt length ${words}: ${photo.alt}`);
  }
  if (!body.includes('loading="lazy"')) throw new Error("Missing lazy loading");
  for (const href of [
    "/books#touring-france-by-train",
    "/books#touring-spain-by-train",
    "https://www.realtravelguides.com/books",
    "https://mybook.to/RealTravelGuidesBooks",
    "https://www.eurostar.com",
    "https://www.sncf-connect.com",
    "https://www.euskotren.eus",
    "https://www.hotelarbaso.com",
    "https://www.narru.es",
    "https://www.taykohotels.com",
  ]) {
    if (!body.includes(`href="${href}"`)) throw new Error(`Missing link ${href}`);
  }
}

async function encodeCover(source) {
  const oriented = await sharp(source, { failOn: "none" }).rotate().metadata();
  let quality = 80;
  let output;
  let meta;
  const limit = 300 * 1000;
  while (quality >= 70) {
    output = await sharp(source, { failOn: "none" })
      .rotate()
      .resize({ width: 1200, withoutEnlargement: true, fit: "inside" })
      .jpeg({ quality, mozjpeg: true })
      .toBuffer();
    meta = await sharp(output).metadata();
    if (output.length <= limit || quality <= 70) break;
    quality -= 5;
  }
  if (meta.format !== "jpeg") throw new Error("Cover is not a JPEG");
  if (meta.width > 1200) throw new Error("Cover is wider than 1200px");
  if (meta.width > oriented.width || meta.height > oriented.height) {
    throw new Error("Cover was enlarged");
  }
  if (meta.width < 200 || meta.height < 200) throw new Error("Cover is below 200 pixels");
  if (output.length > 300 * 1000) throw new Error(`Cover is ${output.length} bytes`);
  return { buffer: output, width: meta.width, height: meta.height, quality, bytes: output.length };
}

async function encodeBody(source) {
  const oriented = await sharp(source, { failOn: "none" }).rotate().metadata();
  const encode = async (quality) => {
    const { data, info } = await sharp(source, { failOn: "none" })
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true, fit: "inside" })
      .webp({ quality, effort: 4 })
      .toBuffer({ resolveWithObject: true });
    return { buffer: data, info, quality };
  };
  let result = await encode(80);
  if (result.buffer.length > 300 * 1024) result = await encode(75);
  if (result.buffer.length > 500 * 1024) result = await encode(70);
  if (result.info.width > oriented.width || result.info.height > oriented.height) {
    throw new Error("Body image was enlarged");
  }
  return {
    buffer: result.buffer,
    width: result.info.width,
    height: result.info.height,
    quality: result.quality,
    bytes: result.buffer.length,
  };
}

async function writeImages(unzip) {
  mkdirSync(LOCAL_DIR, { recursive: true });
  const saved = [];
  for (const photo of PHOTOS) {
    const source = unzip[`word/${photo.media}`];
    if (!source) throw new Error(`Missing ${photo.media}`);
    const encoded = photo.cover ? await encodeCover(source) : await encodeBody(source);
    const dest = path.join(LOCAL_DIR, photo.file);
    writeFileSync(dest, encoded.buffer);
    const storagePath = storagePathFor(photo);
    saved.push({
      file: photo.file,
      role: photo.cover ? "cover" : "body",
      storagePath,
      url: publicUrl(storagePath),
      bytes: encoded.bytes,
      width: encoded.width,
      height: encoded.height,
      quality: encoded.quality,
      contentType: photo.cover ? "image/jpeg" : "image/webp",
      buffer: encoded.buffer,
      over500: encoded.bytes > 500 * 1024,
    });
  }
  return saved;
}

function safeError(err) {
  const message = err?.message || String(err);
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return key ? message.split(key).join("[redacted]") : message;
}

async function uploadAll(supabase, saved) {
  for (const image of saved) {
    const { error } = await supabase.storage.from(BUCKET).upload(image.storagePath, image.buffer, {
      contentType: image.contentType,
      cacheControl: "31536000",
      upsert: false,
    });
    if (error) throw new Error(`Upload failed for ${image.storagePath}: ${error.message}`);
    const head = await fetch(image.url, { method: "HEAD" });
    if (head.status !== 200) {
      throw new Error(`Uploaded ${image.storagePath} but HEAD returned ${head.status}`);
    }
    console.log(`Uploaded ${image.storagePath} ${image.bytes}B ${image.width}x${image.height}`);
  }
}

async function main() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL in .env.local");
  }
  const { paragraphs, unzip } = readDocx(DOC);
  if (paragraphs[0]?.text !== TITLE) {
    throw new Error(`Title mismatch: ${JSON.stringify(paragraphs[0]?.text || "")}`);
  }
  const saved = await writeImages(unzip);
  const { body, socialOmitted } = buildBody(paragraphs, saved);
  assertBody(body, saved);
  const { minutes, words } = estimateReadMinutes(body);
  const publishedAt = new Date().toISOString();
  const cover = saved.find((item) => item.role === "cover");
  const record = {
    slug: SLUG,
    title: TITLE,
    excerpt: EXCERPT,
    cover: cover.url,
    categories: CATEGORIES,
    places: PLACES,
    read_minutes: minutes,
    published_at: publishedAt,
    body,
    images: null,
  };
  writeFileSync(PREVIEW, body, "utf8");
  writeFileSync(
    path.join(path.dirname(PREVIEW), "images-saved.json"),
    JSON.stringify(
      saved.map(({ buffer, ...rest }) => rest),
      null,
      2
    )
  );

  console.log(`Title: ${record.title}`);
  console.log(`Slug: ${record.slug}`);
  console.log(`Excerpt (${EXCERPT.length}): ${record.excerpt}`);
  console.log(`Categories: ${record.categories.join(", ")}`);
  console.log(`Places: ${record.places.join(", ")}`);
  console.log(`Published: ${record.published_at}`);
  console.log(`Words: ${words}`);
  console.log(`Read minutes: ${record.read_minutes}`);
  console.log(`Cover: ${record.cover}`);
  console.log(`Figures: ${(body.match(/<figure>/g) || []).length}`);
  console.log(`Social promo omitted: ${socialOmitted ? "yes" : "no"}`);
  const hrefs = [...body.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
  console.log(`Links (${hrefs.length}):`);
  for (const href of hrefs) console.log(`  ${href}`);
  for (const image of saved) {
    console.log(
      `${image.role} ${image.storagePath} ${image.bytes}B ${image.width}x${image.height} q${image.quality} over500=${image.over500}`
    );
  }

  if (DRY_RUN) {
    console.log("[dry-run] Skipping upload and database write.");
    return;
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Missing Supabase credentials in .env.local");
  }
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  const { data: cats, error: catError } = await supabase.from("categories").select("slug");
  if (catError) throw catError;
  for (const slug of CATEGORIES) {
    if (!(cats || []).some((cat) => cat.slug === slug)) throw new Error(`Category missing: ${slug}`);
    console.log(`Category exists: ${slug}`);
  }
  if (CATEGORIES.includes("italy") || CATEGORIES.includes("switzerland")) {
    throw new Error("Italy or Switzerland category was assigned");
  }
  const { data: existing, error: existingError } = await supabase
    .from("posts")
    .select("slug")
    .eq("slug", SLUG)
    .maybeSingle();
  if (existingError) throw existingError;
  if (existing) throw new Error(`Post already exists: ${SLUG}`);
  const { data: placeRows, error: placeError } = await supabase.from("posts").select("places");
  if (placeError) throw placeError;
  const known = new Set();
  for (const row of placeRows || []) for (const place of row.places || []) known.add(place);
  for (const place of PLACES) {
    if (NEW_PLACES.has(place)) {
      console.log(known.has(place) ? `Place ${place} already exists` : `Place ${place} is a new city tag`);
      continue;
    }
    if (!known.has(place)) throw new Error(`Place tag is not already in use: ${place}`);
    console.log(`Place exists: ${place}`);
  }

  await uploadAll(supabase, saved);
  const { error } = await supabase.from("posts").insert(record);
  if (error) throw error;
  const { data: row, error: readError } = await supabase
    .from("posts")
    .select("slug,title,categories,places,published_at,cover,images,excerpt,read_minutes")
    .eq("slug", SLUG)
    .single();
  if (readError) throw readError;
  console.log("Inserted row:");
  console.log(`slug: ${row.slug}`);
  console.log(`title: ${row.title}`);
  console.log(`categories: ${(row.categories || []).join(", ")}`);
  console.log(`places: ${(row.places || []).join(", ")}`);
  console.log(`published_at: ${row.published_at}`);
  console.log(`cover: ${row.cover}`);
  console.log(`images: ${JSON.stringify(row.images)}`);
  console.log(`excerpt: ${row.excerpt}`);
  console.log(`read_minutes: ${row.read_minutes}`);
  console.log(`bodyHash: ${createHash("sha256").update(body).digest("hex").slice(0, 12)}`);
}

main().catch((err) => {
  console.error(safeError(err));
  process.exit(1);
});
