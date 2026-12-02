/**
 * Publish the Christmas markets article. Not for commit.
 *   node --use-system-ca scripts/_tmp-publish-xmas.mjs --dry-run
 *   node --use-system-ca scripts/_tmp-publish-xmas.mjs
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
  "C:\\Users\\carol\\OneDrive\\KPI\\REAL TRAVEL GUIDES\\BLOG CONTENT\\christmas markets blog.docx";
const PREVIEW =
  "C:\\Users\\carol\\AppData\\Local\\Cursor\\AgentStores\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\xmas\\body.html";

const SLUG = "europes-most-magical-christmas-markets-to-visit-by-train";
const TITLE = "Europe's Most Magical Christmas Markets to Visit by Train";
const EXCERPT =
  "Discover Christmas markets by train, from Alsace and Switzerland to the Alps of Italy, Spain's festive cities, and the classic markets of Germany and Austria.";
const CATEGORIES = ["italy", "spain", "france", "switzerland", "culture"];
const PLACES = [
  "strasbourg",
  "colmar",
  "basel",
  "bern",
  "montreux",
  "lucerne",
  "bolzano",
  "merano",
  "bressanone",
  "madrid",
  "toledo",
  "barcelona",
  "girona",
  "cologne",
  "aachen",
  "nuremberg",
  "vienna",
  "salzburg",
  "innsbruck",
];
const NEW_PLACES = new Set([
  "merano",
  "bressanone",
  "toledo",
  "girona",
  "cologne",
  "aachen",
  "nuremberg",
  "vienna",
  "salzburg",
  "innsbruck",
]);
const PUBLISHED_AT = "2026-12-02";
const IMAGE_DIR = `/images/blog/${SLUG}`;
const FOLDER = path.join("public", "images", "blog", SLUG);
const DIMENSIONS = path.join("lib", "body-image-dimensions.json");

const BOOKS = {
  "Touring France by Train": "/books#touring-france-by-train",
  "Touring Switzerland by Train": "/books#touring-switzerland-by-train",
  "Touring Italy by Train": "/books#touring-italy-by-train",
  "Touring Spain by Train": "/books#touring-spain-by-train",
};

const H2 = new Set([
  "1. France: A Fairytale Christmas in Alsace",
  "2. Switzerland: Christmas Markets Against a Mountain Backdrop",
  "3. Italy: Discover the Alpine Christmas Markets of South Tyrol",
  "4. Spain: A Different Kind of Christmas Market Experience",
  "5. Germany: The Home of Traditional Christmas Markets",
  "6. Austria: An Elegant Alpine Christmas",
  "Three Inspiring Multi-Country Christmas Market Itineraries by Train",
  "Europe's Christmas Markets at a Glance",
  "Getting to Europe's Christmas Markets by Train",
  "Practical Tips for Visiting European Christmas Markets by Train",
  "Discover More of Europe by Train with Real Travel Guides",
]);

const H3 = new Set([
  "Strasbourg \u2013 France's Capital of Christmas",
  "Colmar \u2013 A Christmas Card Come to Life",
  "Beyond the Cities: The Alsatian Wine Villages",
  "Basel \u2013 A Traditional Swiss Christmas",
  "Bern \u2013 Festive Charm in Switzerland's Historic Capital",
  "Montreux \u2013 Christmas on the Shores of Lake Geneva",
  "Combine Christmas Markets with the GoldenPass Railway",
  "Bolzano \u2013 Italy's Original Alpine Christmas Market",
  "Merano \u2013 Christmas, Mountains and Thermal Baths",
  "Bressanone \u2013 Baroque Architecture and Alpine Traditions",
  "Look Beyond the Best-Known Markets",
  "Madrid \u2013 Christmas in the Spanish Capital",
  "A Festive Day Trip to Toledo",
  "Barcelona \u2013 Discover Catalonia's Unusual Christmas Traditions",
  "Girona \u2013 A Quieter Catalan Christmas",
  "Cologne \u2013 Christmas Beneath a Gothic Cathedral",
  "Aachen \u2013 Gingerbread and Imperial History",
  "Nuremberg \u2013 A Classic Bavarian Christmas",
  "Vienna \u2013 Christmas in an Imperial Capital",
  "Salzburg \u2013 Christmas in the City of Mozart",
  "Innsbruck \u2013 Christmas in the Heart of the Alps",
  "The Alsatian and Swiss Christmas Trail \u2013 5 to 6 Nights",
  "The Great Alpine Christmas Adventure \u2013 7 to 9 Nights",
  "A Spanish Festive Escape \u2013 6 to 7 Nights",
  "From the UK",
  "From Mainland Europe",
  "Arriving from Outside Europe",
  "Travel Midweek",
  "Choose a Railway Hub Rather Than Moving Every Night",
  "Check the December Timetable Change",
  "Book International and High-Speed Trains Ahead",
  "Don't Assume All Markets Stay Open Until Christmas",
  "Pack for the Markets, Not Just the Train",
  "Make Time for More Than the Markets",
]);

const GLANCE_HEADERS = new Set([
  "Destination",
  "2026\u201327 principal market dates",
  "Best for",
]);

const PHOTOS = [
  {
    file: "montreux-lakeside-sleigh.jpg",
    cover: true,
    alt: "Wooden market chalets beside a lake at dusk, with a flying sleigh and snowy mountains",
  },
  {
    file: "strasbourg-christmas-carousel.jpg",
    cover: false,
    alt: "A Christmas market and lit carousel in a stone square flying the French flag",
  },
  {
    file: "colmar-half-timbered-lights.jpg",
    cover: false,
    alt: "Half-timbered houses outlined in Christmas lights above a crowded cobbled square",
  },
  {
    file: "basel-minster-christmas-tree.jpg",
    cover: false,
    alt: "A red sandstone cathedral with twin spires and a lit Christmas tree at night",
  },
  {
    file: "festive-market-drinks.jpg",
    cover: false,
    alt: "Two ceramic mugs of frothy drinks on a bar mat, one pale and one dark",
  },
  {
    file: "lakeside-bauble-sculpture.jpg",
    cover: false,
    alt: "A giant illuminated bauble on a wooden deck beside a lake at sunset",
  },
  {
    file: "bolzano-christmas-carousel.jpg",
    cover: false,
    alt: "A night market with a striped carousel, a white statue and a church spire",
  },
  {
    file: "vipiteno-lantern-street.jpg",
    cover: false,
    alt: "Pastel houses outlined in warm lights, seen from a stone gateway with a statue",
  },
  {
    file: "christmas-decoration-stall.jpg",
    cover: false,
    alt: "Pinecone wreaths, red ribbons and tall candles hanging at a Christmas decorations stall",
  },
  {
    file: "toledo-cathedral-night-market.jpg",
    cover: false,
    alt: "A night market and carousel before a floodlit cathedral flying Spanish flags",
  },
  {
    file: "cologne-cathedral-red-stalls.jpg",
    cover: false,
    alt: "Red-roofed market stalls and a lit tree below a twin-spired Gothic cathedral",
  },
  {
    file: "aachen-town-hall-market.jpg",
    cover: false,
    alt: "An aerial view of Christmas stalls around a tall dark-roofed town hall at dusk",
  },
  {
    file: "salzburg-market-fortress.jpg",
    cover: false,
    alt: "A crowded Christmas market and large tree in a square below a fortress-topped hill",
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
    const bold = /<w:b\/>|<w:b w:val="(1|true|on)"\/>/.test(props) && !/<w:b w:val="(0|false|off)"\/>/.test(props);
    const text = [...run.replace(/<w:br\b[^>]*\/?>/g, "\n").matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)]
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
    const images = [...block.matchAll(/r:embed="([^"]+)"/g)].map((match) => relMap[match[1]] || match[1]);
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

function normalizeHref(href) {
  if (href === "https://en.firadesantallucia.cat") return "https://firadesantallucia.cat/";
  return href;
}

function collapse(value) {
  return value.replace(/\s+/g, " ").trim();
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
        const label = collapse(seg.text).replace(/:\s*$/, "");
        return `<a href="${escapeHtml(normalizeHref(seg.href))}" target="_blank" rel="noopener noreferrer">${escapeHtml(label || collapse(seg.text))}</a>`;
      }
      const text = escapeHtml(seg.text);
      if (!seg.bold || !seg.text.trim()) return text;
      const lead = text.match(/^\s*/)[0];
      const tail = text.match(/\s*$/)[0];
      return `${lead}<strong>${text.trim()}</strong>${tail}`;
    })
    .join("");
  return html.replace(/[ \t]{2,}/g, " ").replace(/\s+/g, " ").replace(/<\/strong>([A-Za-z0-9])/g, "</strong> $1").trim();
}

function renderLinked(runs) {
  const pieces = [];
  let pending = "";
  const flushText = () => {
    if (!collapse(pending)) {
      pending = "";
      return;
    }
    pieces.push({ type: "text", text: collapse(pending) });
    pending = "";
  };
  for (const run of runs) {
    const trimmed = collapse(run.text);
    if (run.bold && trimmed === "Useful links:") {
      flushText();
      pieces.push({ type: "strong", text: "Useful links:" });
      continue;
    }
    if (
      run.bold &&
      (trimmed.startsWith("Discover our complete Touring by Train collection") ||
        trimmed.startsWith("Explore our guides on Amazon"))
    ) {
      flushText();
      pieces.push({ type: "strong", text: trimmed.replace(/:\s*$/, ":") });
      continue;
    }
    if (run.href) {
      const label = collapse(pending).replace(/:\s*$/, "");
      pending = "";
      pieces.push({
        type: "link",
        href: normalizeHref(run.href),
        text: label || collapse(run.text),
      });
      continue;
    }
    pending += run.text;
  }
  flushText();

  const links = pieces.filter((piece) => piece.type === "link");
  const strong = pieces.find((piece) => piece.type === "strong");
  if (strong && strong.text === "Useful links:" && links.length > 1 && pieces.every((piece) => piece.type !== "text")) {
    const joined = links
      .map((link, index) => {
        const anchor = `<a href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.text)}</a>`;
        if (index === 0) return anchor;
        if (index === links.length - 1) return ` and ${anchor}`;
        return `, ${anchor}`;
      })
      .join("");
    return `<strong>Useful links:</strong> ${joined}.`;
  }

  return pieces
    .map((piece) => {
      if (piece.type === "strong") return `<strong>${escapeHtml(piece.text)}</strong>`;
      if (piece.type === "link") {
        return `<a href="${escapeHtml(piece.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(piece.text)}</a>`;
      }
      return escapeHtml(piece.text);
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;])/g, "$1")
    .trim();
}

function figure(photo) {
  return `<figure><img src="${escapeHtml(`${IMAGE_DIR}/${photo.file}`)}" alt="${escapeHtml(photo.alt)}" loading="lazy" decoding="async" /></figure>`;
}

function bookParagraph(runs) {
  const titleRun = runs.find((run) => run.bold && BOOKS[collapse(run.text)]);
  if (!titleRun) return null;
  const title = collapse(titleRun.text);
  const rest = collapse(runs.map((run) => (run === titleRun ? "" : run.text)).join(""));
  return `<a href="${BOOKS[title]}"><strong>${escapeHtml(title)}</strong></a>${rest ? ` ${escapeHtml(rest).replace(/^–/, "\u2013")}` : ""}`.replace(
    /\s+\u2013/,
    " \u2013"
  );
}

function buildBody(paragraphs) {
  const parts = [];
  const seen = new Set();
  let photo = 0;
  let socialOmitted = false;
  let index = 0;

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
    if (text === "Real Travel Guides \u2013 Real Travel. By Rail.") {
      parts.push(`<p><strong>${escapeHtml(text)}</strong></p>`);
      index += 1;
      continue;
    }
    if (H2.has(text)) {
      seen.add(text);
      parts.push(`<h2>${escapeHtml(text)}</h2>`);
      index += 1;
      if (text === "Europe's Christmas Markets at a Glance") {
        for (let n = 0; n < 3; n += 1) {
          const header = paragraphs[index];
          if (!header || !GLANCE_HEADERS.has(header.text)) {
            throw new Error(`Glance header mismatch: ${header?.text || "missing"}`);
          }
          index += 1;
        }
        let rows = 0;
        while (paragraphs[index] && !paragraphs[index].text.startsWith("These dates refer")) {
          const destination = paragraphs[index];
          const dates = paragraphs[index + 1];
          const best = paragraphs[index + 2];
          if (!destination?.text || !dates?.text || !best?.text) throw new Error("Incomplete glance row");
          if (destination.images.length || dates.images.length || best.images.length) {
            throw new Error("Image inside the glance table");
          }
          parts.push(
            `<p><strong>${escapeHtml(destination.text)}.</strong> ${escapeHtml(dates.text)}. ${escapeHtml(best.text)}.</p>`
          );
          index += 3;
          rows += 1;
        }
        if (rows !== 13) throw new Error(`Expected 13 glance rows, found ${rows}`);
      }
      continue;
    }
    if (H3.has(text)) {
      seen.add(text);
      parts.push(`<h3>${escapeHtml(text)}</h3>`);
      index += 1;
      continue;
    }
    if (text.includes("\u2192")) {
      parts.push(`<p><strong>${escapeHtml(text)}</strong></p>`);
      index += 1;
      continue;
    }
    const textual = para.runs.filter((run) => run.text.trim());
    if (textual.length && textual.every((run) => run.bold) && !GLANCE_HEADERS.has(text)) {
      throw new Error(`Unexpected bold paragraph: ${JSON.stringify(text)}`);
    }

    const linkedBook = bookParagraph(para.runs);
    if (linkedBook) {
      parts.push(`<p>${linkedBook}</p>`);
      index += 1;
      continue;
    }
    const html = para.runs.some((run) => run.href) ? renderLinked(para.runs) : renderRich(para.runs);
    if (!html) throw new Error(`Empty paragraph from: ${text.slice(0, 80)}`);
    parts.push(`<p>${html}</p>`);
    index += 1;
  }

  if (photo !== PHOTOS.length) throw new Error(`Expected ${PHOTOS.length} photographs, matched ${photo}`);
  const missing = [...H2, ...H3].filter((heading) => !seen.has(heading));
  if (missing.length) throw new Error(`Unmatched headings:\n${missing.join("\n")}`);
  return { body: parts.join("\n"), socialOmitted };
}

function estimateReadMinutes(html) {
  const text = html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();
  const words = text.split(/\s+/).filter(Boolean).length;
  return { minutes: Math.max(1, Math.round(words / 200)), words };
}

function assertExcerpt() {
  if (EXCERPT.length < 140 || EXCERPT.length > 160) throw new Error(`Excerpt is ${EXCERPT.length} characters`);
  if (!/[.!?]$/.test(EXCERPT)) throw new Error("Excerpt does not end a sentence");
}

function assertBody(body) {
  const banned = ["LINK IN BIO", "Follow us on Instagram", "href=\"#\"", "touring-germany", "touring-austria", "en.firadesantallucia"];
  for (const marker of banned) {
    if (body.includes(marker)) throw new Error(`Disallowed text in the article: ${marker}`);
  }
  if (/\/books#[^"']*(germany|austria)/i.test(body)) throw new Error("A Germany or Austria book URL was added");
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
    "/books#touring-spain-by-train",
    "https://www.realtravelguides.com/books",
    "https://mybook.to/RealTravelGuidesBooks",
    "https://www.sncf-connect.com",
    "https://www.sbb.ch/en",
    "https://www.gpx.swiss",
    "https://www.trenitalia.com",
    "https://www.renfe.com",
    "https://www.bahn.de",
    "https://www.oebb.at/en",
    "https://www.nightjet.com/en",
    "https://www.eurostar.com",
    "https://www.eurail.com",
    "https://firadesantallucia.cat/",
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
    if (meta.width > oriented.width || meta.height > oriented.height) throw new Error(`${photo.file} was enlarged`);
    if (photo.cover && (meta.width < 200 || meta.height < 200)) throw new Error("Cover is below 200 pixels");
    if (photo.cover && output.length > 300 * 1000) throw new Error(`Cover is ${output.length} bytes`);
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
  const prefix = `${IMAGE_DIR}/`;
  const entryRe = new RegExp(`  ${JSON.stringify(prefix).slice(0, -1)}[^"]+": \\{[\\s\\S]*?\\},${nl}`, "g");
  text = text.replace(entryRe, "");
  const block = [...bodyImages]
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(
      (image) =>
        `  ${JSON.stringify(image.path)}: {${nl}    "width": ${image.width},${nl}    "height": ${image.height}${nl}  },`
    )
    .join(nl);
  const marker = `${nl}  "/images/blog/munich-to-milan-and-rome-by-frecciarossa/alpine-valley-meadows.jpg"`;
  const at = text.indexOf(marker);
  if (at < 0) throw new Error("Could not find the dimension insert point");
  text = `${text.slice(0, at)}${nl}${block}${text.slice(at)}`;
  const parsed = JSON.parse(text);
  for (const image of bodyImages) {
    const listed = parsed[image.path];
    if (!listed || listed.width !== image.width || listed.height !== image.height) {
      throw new Error(`Dimension mismatch for ${image.path}`);
    }
  }
  if (parsed[`${IMAGE_DIR}/${PHOTOS[0].file}`]) throw new Error("Cover was added to the dimension list");
  writeFileSync(DIMENSIONS, text);
}

function safeError(err) {
  const message = err?.message || String(err);
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return key ? message.split(key).join("[redacted]") : message;
}

async function main() {
  assertExcerpt();
  const { paragraphs, unzip } = readDocx(DOC);
  if (paragraphs[0]?.text !== TITLE) throw new Error(`Title mismatch: ${JSON.stringify(paragraphs[0]?.text || "")}`);
  const saved = await writeImages(unzip);
  const { body, socialOmitted } = buildBody(paragraphs);
  assertBody(body);
  const { minutes, words } = estimateReadMinutes(body);
  const record = {
    slug: SLUG,
    title: TITLE,
    excerpt: EXCERPT,
    cover: `${IMAGE_DIR}/${PHOTOS[0].file}`,
    categories: CATEGORIES,
    places: PLACES,
    read_minutes: minutes,
    published_at: PUBLISHED_AT,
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
    console.log(`${image.role} ${image.path} ${image.bytes}B ${image.width}x${image.height} q${image.quality} over500=${image.over500}`);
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
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const { data: cats, error: catError } = await supabase.from("categories").select("slug");
  if (catError) throw catError;
  for (const slug of CATEGORIES) {
    if (!(cats || []).some((cat) => cat.slug === slug)) throw new Error(`Category missing: ${slug}`);
    console.log(`Category exists: ${slug}`);
  }
  const { data: existing, error: existingError } = await supabase.from("posts").select("slug").eq("slug", SLUG).maybeSingle();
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
