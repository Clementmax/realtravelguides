/**
 * Publish the Europe by Train year-end article. Not for commit.
 *   node --use-system-ca scripts/_tmp-publish-year-end.mjs --dry-run
 *   node --use-system-ca scripts/_tmp-publish-year-end.mjs
 */
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { inflateRawSync } from "node:zlib";
import sharp from "sharp";

dotenv.config({ path: ".env.local" });

const DRY_RUN = process.argv.includes("--dry-run");
const DOC =
  "C:\\Users\\carol\\OneDrive\\KPI\\REAL TRAVEL GUIDES\\BLOG CONTENT\\Europe by Train Year End Blog.docx";
const PREVIEW =
  "C:\\Users\\carol\\AppData\\Local\\Cursor\\AgentStores\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\year-end\\body.html";

const SLUG = "europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027";
const TITLE = "Europe by Train: 10 Exciting Rail Journeys to Look Forward to in 2027";
const EXCERPT =
  "Ten rail journeys to watch in 2027, from Alpine Frecciarossa trains and Riviera services to night trains, cheaper slow routes and new cross-border links.";
const CATEGORIES = ["scenicroutes", "france", "italy", "switzerland"];
const PLACES = [
  "munich",
  "milan",
  "rome",
  "innsbruck",
  "bolzano",
  "verona",
  "florence",
  "bologna",
  "zurich",
  "genoa",
  "la-spezia",
  "cinque-terre",
  "lucerne",
  "pisa",
  "lucca",
  "rimini",
  "ancona",
  "ravenna",
  "basel",
  "strasbourg",
  "lille",
  "bern",
  "interlaken",
  "paris",
  "nice",
  "monaco",
  "menton",
  "como",
  "lugano",
  "brussels",
  "amsterdam",
  "antwerp",
  "hamburg",
];
const NEW_PLACES = new Set(["brussels", "amsterdam", "antwerp", "hamburg"]);
const IMAGE_DIR = `/images/blog/${SLUG}`;
const FOLDER = path.join("public", "images", "blog", SLUG);
const DIMENSIONS = path.join("lib", "body-image-dimensions.json");

const H2 = new Set([
  "Munich to Milan and Rome: Across the Alps by Frecciarossa",
  "Zurich to the Italian Riviera: From the Alps to the Mediterranean",
  "Zurich to the Adriatic: A New Direct Route to Italy's Eastern Coast",
  "Brussels to Basel: A New High-Speed Gateway to Switzerland",
  "Amsterdam to Paris from €19: Affordable Slow Travel with GoVolta",
  "Brussels to Milan: Wake Up in the Italian Lakes",
  "Amsterdam to Zurich: A New Generation of Night Train Travel",
  "London to Antwerp: Discover One of Belgium's Coolest Cities",
  "Hamburg to Munich: A Different Approach to Overnight Trains",
  "Paris to Monte Carlo: A New Journey for the Venice Simplon-Orient-Express",
  "More European Rail Developments to Watch in 2027",
  "Europe's Most Exciting Rail Developments for 2027 at a Glance",
  "Five European Rail Travel Trends Shaping 2027",
  "Practical Tips for Planning Your 2027 European Rail Holiday",
  "Make 2027 the Year You Discover Europe by Train",
]);

const H3 = new Set([
  "Make it a journey, not just a transfer",
  "Discover the Italian Riviera without a car",
  "A suggested ten-night holiday",
  "Why explore the Adriatic?",
  "Combine culture and coastline",
  "Three countries, one wonderful holiday",
  "What about travelling from the UK?",
  "The interesting part is the route",
  "Is it worth the extra time?",
  "Why we love this journey",
  "Getting there from London",
  "Introducing the Mini Cabin",
  "Arrive in Switzerland ready to explore",
  "Beyond Brussels and Bruges",
  "One important booking detail",
  "What will be different?",
  "A gateway to Scandinavia and the Alps",
  "Experience the same coastline without the luxury price tag",
  "A suggested Mediterranean rail adventure",
  "Better connections between France and Switzerland",
  "From Austria towards Eastern Europe",
  "More trains between Austria and Italy",
  "Spain and France: A market worth watching",
  "1. National railway networks are becoming more interconnected",
  "2. Night trains are becoming more personal",
  "3. Affordable alternatives to high-speed rail are emerging",
  "4. International train booking is gradually becoming easier",
  "5. The journey is becoming part of the holiday again",
  "Check that new services are actually running",
  "Look out for engineering works in Austria and Germany",
  "Compare individual tickets with rail passes",
  "Book overnight accommodation early",
  "Build in meaningful stopovers",
  "Be flexible about where you start and finish",
]);

const STATUS = /^(Expected launch|Introduced|Launched|Target launch|Inaugural departure):/;
const GLANCE_HEADERS = new Set([
  "Route or service",
  "Status at year-end 2026",
  "Main attraction",
]);

const PHOTOS = [
  {
    file: "alpine-red-train-valley.jpg",
    cover: true,
    alt: "A red passenger train crossing a forested alpine valley beneath rocky mountain peaks",
  },
  {
    file: "frecciarossa-tunnel.jpg",
    cover: false,
    alt: "A red high-speed train emerging from a stone tunnel on a wooded railway line",
  },
  {
    file: "coastal-train-clifftop-village.jpg",
    cover: false,
    alt: "A blue and white train rounding a coastal cliff beneath a hillside village",
  },
  {
    file: "aerial-beach-umbrellas.jpg",
    cover: false,
    alt: "An aerial view of a long sandy beach lined with rows of white umbrellas",
  },
  {
    file: "riverside-cathedral-spires.jpg",
    cover: false,
    alt: "A wide river curving past a historic city with twin cathedral spires at sunset",
  },
  {
    file: "eiffel-tower-seine.jpg",
    cover: false,
    alt: "The Eiffel Tower rising above the Seine, with boats and riverside trees",
  },
  {
    file: "gothic-cathedral-town-square.jpg",
    cover: false,
    alt: "A Gothic cathedral with a tall spire overlooking a square of colourful houses",
  },
  {
    file: "lakeside-town-bell-tower.jpg",
    cover: false,
    alt: "A stone bell tower above terracotta rooftops overlooking a mountain lake",
  },
  {
    file: "riverside-city-dusk.jpg",
    cover: false,
    alt: "A riverside city at dusk with a stone bridge, church spires and lights on the water",
  },
  {
    file: "cathedral-city-skyline.jpg",
    cover: false,
    alt: "A city skyline of red-tiled roofs dominated by a tall Gothic cathedral tower",
  },
  {
    file: "historic-square-sunset.jpg",
    cover: false,
    alt: "A historic square at sunset with ornate gables, a clock tower and a tall column",
  },
  {
    file: "ornate-casino-fountain.jpg",
    cover: false,
    alt: "An ornate cream casino with green domes, palm trees and a fountain in the foreground",
  },
  {
    file: "sleeping-car-attendant.jpg",
    cover: false,
    alt: "A uniformed attendant pulling a suitcase beside a dark blue sleeping-car on a platform",
  },
];

const HREF_FIX = {
  "https://www.europeansleeper.com": "https://www.europeansleeper.eu",
  "https://europeansleeper.com/milan": "https://www.europeansleeper.eu/milan",
};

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

function normalizeHref(href) {
  return HREF_FIX[href] || href;
}

function isInternal(href) {
  return href.startsWith("/") || href.startsWith("https://www.realtravelguides.com/");
}

function anchor(href, label) {
  const fixed = normalizeHref(href);
  const visible = label === href || label === `${href}/` ? fixed : label;
  const safeHref = escapeHtml(fixed);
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

function figure(photo) {
  return `<figure><img src="${escapeHtml(`${IMAGE_DIR}/${photo.file}`)}" alt="${escapeHtml(photo.alt)}" loading="lazy" decoding="async" /></figure>`;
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

function buildBody(paragraphs) {
  const parts = [];
  const seen = new Set();
  let photo = 0;
  let socialOmitted = false;
  let index = 0;
  let booksAdded = false;

  while (index < paragraphs.length) {
    const para = paragraphs[index];
    if (para.text && /^Follow us on Instagram and Facebook\b/.test(para.text)) {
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
        if (image.cover) continue;
        parts.push(figure(image));
      }
      index += 1;
      continue;
    }

    const { text } = para;
    if (!text || text === TITLE) {
      index += 1;
      continue;
    }
    if (text.startsWith("As 2026 draws to a close")) {
      parts.push(`<p>${escapeHtml(text)}</p>`);
      index += 1;
      continue;
    }
    if (text === "Real Travel Guides – Real Travel. By Rail.") {
      parts.push(`<p><strong>${escapeHtml(text)}</strong></p>`);
      index += 1;
      continue;
    }
    if (H2.has(text)) {
      seen.add(text);
      parts.push(`<h2>${escapeHtml(text)}</h2>`);
      index += 1;
      if (text === "Europe's Most Exciting Rail Developments for 2027 at a Glance") {
        for (let n = 0; n < 3; n += 1) {
          const header = paragraphs[index];
          if (!header || !GLANCE_HEADERS.has(header.text)) {
            throw new Error(`Glance header mismatch: ${header?.text || "missing"}`);
          }
          index += 1;
        }
        let rows = 0;
        while (paragraphs[index] && !paragraphs[index].text.startsWith("Some services are already")) {
          const route = paragraphs[index];
          const status = paragraphs[index + 1];
          const attraction = paragraphs[index + 2];
          if (!route?.text || !status?.text || !attraction?.text) {
            throw new Error("Incomplete glance row");
          }
          parts.push(
            `<p><strong>${escapeHtml(route.text)}.</strong> ${escapeHtml(status.text)}. ${escapeHtml(attraction.text)}.</p>`
          );
          index += 3;
          rows += 1;
        }
        if (rows !== 10) throw new Error(`Expected 10 glance rows, found ${rows}`);
      }
      continue;
    }
    if (H3.has(text)) {
      seen.add(text);
      parts.push(`<h3>${escapeHtml(text)}</h3>`);
      index += 1;
      continue;
    }
    if (STATUS.test(text)) {
      parts.push(`<p><strong>${escapeHtml(text)}</strong></p>`);
      index += 1;
      continue;
    }
    if (text === "Useful links:" || text === "Useful link:") {
      const links = [];
      index += 1;
      while (paragraphs[index]?.runs.some((run) => run.href) && !paragraphs[index].text.startsWith("Instagram:")) {
        const href = paragraphs[index].runs.find((run) => run.href)?.href;
        links.push({ href, text: paragraphs[index].text });
        index += 1;
      }
      if (!links.length) throw new Error("Useful links heading had no URLs");
      const label = text === "Useful link:" ? "Useful link:" : "Useful links:";
      parts.push(`<p><strong>${label}</strong> ${joinLinks(links)}.</p>`);
      continue;
    }
    if (text.startsWith("Useful link:")) {
      const href = para.runs.find((run) => run.href)?.href;
      if (!href) throw new Error(`Useful link missing href: ${text}`);
      const label = para.runs.filter((run) => run.href).map((run) => run.text).join("").trim();
      parts.push(`<p><strong>Useful link:</strong> ${anchor(href, label || href)}.</p>`);
      index += 1;
      continue;
    }
    if (text.startsWith("Discover our complete Touring by Train collection:")) {
      index += 1;
      const href = paragraphs[index]?.runs.find((run) => run.href)?.href;
      if (!href) throw new Error("Missing collection URL");
      parts.push(
        `<p><strong>Discover our complete Touring by Train collection:</strong> ${anchor(href, paragraphs[index].text)}</p>`
      );
      index += 1;
      continue;
    }
    if (text.startsWith("Explore our guides on Amazon:")) {
      index += 1;
      const href = paragraphs[index]?.runs.find((run) => run.href)?.href;
      if (!href) throw new Error("Missing Amazon collection URL");
      parts.push(
        `<p><strong>Explore our guides on Amazon:</strong> ${anchor(href, paragraphs[index].text)}</p>`
      );
      index += 1;
      continue;
    }
    if (
      !booksAdded &&
      text.startsWith("Each guide includes flexible itineraries")
    ) {
      parts.push(`<p>${renderRich(para.runs)}</p>`);
      parts.push(
        `<p>For the practical routes behind these journeys, see <a href="/books#touring-france-by-train"><strong>Touring France by Train</strong></a>, <a href="/books#touring-italy-by-train"><strong>Touring Italy by Train</strong></a> and <a href="/books#touring-switzerland-by-train"><strong>Touring Switzerland by Train</strong></a>.</p>`
      );
      booksAdded = true;
      index += 1;
      continue;
    }

    const html = renderRich(para.runs);
    if (!html) throw new Error(`Empty paragraph from: ${text.slice(0, 80)}`);
    parts.push(`<p>${html}</p>`);
    index += 1;
  }

  if (photo !== PHOTOS.length) throw new Error(`Expected ${PHOTOS.length} photographs, matched ${photo}`);
  if (!booksAdded) throw new Error("Book paragraph was not added");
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

function assertExcerpt() {
  if (EXCERPT.length < 140 || EXCERPT.length > 160) {
    throw new Error(`Excerpt is ${EXCERPT.length} characters`);
  }
  if (!/[.!?]$/.test(EXCERPT)) throw new Error("Excerpt does not end a sentence");
}

function assertBody(body) {
  const banned = [
    "Follow us on Instagram",
    'href="#"',
    "touring-spain",
    "touring-germany",
    "touring-austria",
    "europeansleeper.com",
  ];
  for (const marker of banned) {
    if (body.includes(marker)) throw new Error(`Disallowed text in the article: ${marker}`);
  }
  if (body.includes("<h1")) throw new Error("Body contains an H1");
  if (body.includes("<br")) throw new Error("Body contains a line break");
  if (body.includes("<figcaption")) throw new Error("Caption was invented");
  if (/  +/.test(body.replace(/<[^>]+>/g, ""))) throw new Error("Double space in visible text");
  if (body.includes(PHOTOS[0].file)) throw new Error("Cover photograph was repeated in the body");
  const figures = (body.match(/<figure>/g) || []).length;
  if (figures !== 12) throw new Error(`Expected 12 figures, found ${figures}`);
  for (const photo of PHOTOS.filter((item) => !item.cover)) {
    if (!body.includes(`src="${IMAGE_DIR}/${photo.file}"`)) throw new Error(`Missing ${photo.file}`);
    const words = wordCount(photo.alt);
    if (words < 8 || words > 18) throw new Error(`Alt length ${words}: ${photo.alt}`);
  }
  if (!body.includes('loading="lazy"')) throw new Error("Missing lazy loading");
  for (const href of [
    "/books#touring-france-by-train",
    "/books#touring-switzerland-by-train",
    "/books#touring-italy-by-train",
    "/post/munich-to-milan-and-rome-by-frecciarossa",
    "https://www.realtravelguides.com/books",
    "https://mybook.to/RealTravelGuidesBooks",
    "https://mybook.to/FranceAuFilDesRails",
    "https://www.sncf-connect.com",
    "https://www.europeansleeper.eu",
    "https://www.europeansleeper.eu/milan",
  ]) {
    if (!body.includes(`href="${href}"`)) throw new Error(`Missing link ${href}`);
  }
}

async function writeImages(unzip) {
  mkdirSync(FOLDER, { recursive: true });
  const saved = [];
  for (let index = 0; index < PHOTOS.length; index += 1) {
    const photo = PHOTOS[index];
    const media = `word/media/image${index + 1}.jpeg`;
    const source = unzip[media];
    if (!source) throw new Error(`Missing ${media}`);
    const oriented = await sharp(source, { failOn: "none" }).rotate().metadata();
    const maxWidth = photo.cover ? 1200 : 1600;
    let quality = 80;
    let output;
    let meta;
    const limit = 300 * 1000;
    while (quality >= 75) {
      output = await sharp(source, { failOn: "none" })
        .rotate()
        .resize({ width: maxWidth, withoutEnlargement: true, fit: "inside" })
        .jpeg({ quality, mozjpeg: true })
        .toBuffer();
      meta = await sharp(output).metadata();
      if (output.length <= limit || quality <= 75) break;
      quality -= 5;
    }
    if (output.length > 500 * 1024) {
      quality = 70;
      output = await sharp(source, { failOn: "none" })
        .rotate()
        .resize({ width: maxWidth, withoutEnlargement: true, fit: "inside" })
        .jpeg({ quality, mozjpeg: true })
        .toBuffer();
      meta = await sharp(output).metadata();
    }
    if (meta.format !== "jpeg") throw new Error(`${photo.file} is not a JPEG`);
    if (!meta.width || !meta.height) throw new Error(`${photo.file} has no pixels`);
    if (meta.width > oriented.width || meta.height > oriented.height) {
      throw new Error(`${photo.file} was enlarged`);
    }
    if (photo.cover && (meta.width < 200 || meta.height < 200)) {
      throw new Error("Cover is below 200 pixels");
    }
    if (photo.cover && output.length > 300 * 1000) {
      throw new Error(`Cover is ${output.length} bytes`);
    }
    const dest = path.join(FOLDER, photo.file);
    writeFileSync(dest, output);
    const fromDisk = await sharp(dest).metadata();
    const bytes = statSync(dest).size;
    if (fromDisk.width !== meta.width || fromDisk.height !== meta.height || bytes !== output.length) {
      throw new Error(`Saved metadata mismatch for ${photo.file}`);
    }
    saved.push({
      file: photo.file,
      path: `${IMAGE_DIR}/${photo.file}`,
      role: photo.cover ? "cover" : "body",
      bytes,
      width: fromDisk.width,
      height: fromDisk.height,
      quality,
      over500: bytes > 500 * 1024,
    });
  }
  return saved;
}

function updateDimensions(saved) {
  const bodyImages = saved.filter((image) => image.role === "body");
  let text = readFileSync(DIMENSIONS, "utf8");
  const nl = text.includes("\r\n") ? "\r\n" : "\n";
  const parsedExisting = JSON.parse(text);
  if (parsedExisting[`${IMAGE_DIR}/${PHOTOS[0].file}`]) {
    throw new Error("Cover was added to the dimension list");
  }
  const block = [...bodyImages]
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(
      (image) =>
        `  ${JSON.stringify(image.path)}: {${nl}    "width": ${image.width},${nl}    "height": ${image.height}${nl}  },`
    )
    .join(nl);
  const marker = `${nl}  "/images/blog/europes-most-magical-christmas-markets-to-visit-by-train/`;
  const at = text.indexOf(marker);
  if (at < 0) throw new Error("Could not find the dimension insert point");
  if (!text.includes(`${IMAGE_DIR}/`)) {
    text = `${text.slice(0, at)}${nl}${block}${text.slice(at)}`;
  } else {
    const prefix = `${IMAGE_DIR}/`;
    const entryRe = new RegExp(
      `  ${JSON.stringify(prefix).slice(0, -1)}[^"]+": \\{[\\s\\S]*?\\},${nl}`,
      "g"
    );
    text = text.replace(entryRe, "");
    const again = text.indexOf(marker);
    if (again < 0) throw new Error("Could not find the dimension insert point after cleanup");
    text = `${text.slice(0, again)}${nl}${block}${text.slice(again)}`;
  }
  writeFileSync(DIMENSIONS, text);
  const check = JSON.parse(readFileSync(DIMENSIONS, "utf8"));
  for (const image of bodyImages) {
    const listed = check[image.path];
    if (!listed || listed.width !== image.width || listed.height !== image.height) {
      throw new Error(`Dimension mismatch for ${image.path}`);
    }
  }
}

function safeError(err) {
  const message = err?.message || String(err);
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return key ? message.split(key).join("[redacted]") : message;
}

async function main() {
  assertExcerpt();
  const { paragraphs, unzip } = readDocx(DOC);
  if (paragraphs[0]?.text !== TITLE) {
    throw new Error(`Title mismatch: ${JSON.stringify(paragraphs[0]?.text || "")}`);
  }
  const saved = await writeImages(unzip);
  const { body, socialOmitted } = buildBody(paragraphs);
  assertBody(body);
  const { minutes, words } = estimateReadMinutes(body);
  const publishedAt = new Date().toISOString();
  if (new Date(publishedAt).getTime() > Date.now() + 1000) {
    throw new Error("published_at is in the future");
  }
  const record = {
    slug: SLUG,
    title: TITLE,
    excerpt: EXCERPT,
    cover: `${IMAGE_DIR}/${PHOTOS[0].file}`,
    categories: CATEGORIES,
    places: PLACES,
    read_minutes: minutes,
    published_at: publishedAt,
    body,
    images: null,
  };
  writeFileSync(PREVIEW, body, "utf8");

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
      `${image.role} ${image.path} ${image.bytes}B ${image.width}x${image.height} q${image.quality} over500=${image.over500}`
    );
  }
  updateDimensions(saved);
  console.log("Updated body image dimensions from saved files.");

  if (DRY_RUN) {
    console.log("[dry-run] Skipping database write.");
    return;
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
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
  if (CATEGORIES.includes("spain") || CATEGORIES.includes("culture")) {
    throw new Error("Spain or culture category was assigned");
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
}

main().catch((err) => {
  console.error(safeError(err));
  process.exit(1);
});
