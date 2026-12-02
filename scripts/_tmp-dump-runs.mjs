import { readFileSync, writeFileSync } from "node:fs";
import { inflateRawSync } from "node:zlib";

const DOC =
  "C:\\Users\\carol\\OneDrive\\KPI\\REAL TRAVEL GUIDES\\BLOG CONTENT\\christmas markets blog.docx";
const OUT =
  "C:\\Users\\carol\\AppData\\Local\\Cursor\\AgentStores\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\xmas\\runs.txt";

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
    const italic = /<w:i\/>|<w:i w:val="(1|true|on)"\/>/.test(props);
    const text = [...run.replace(/<w:br\b[^>]*\/?>/g, "\n").matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)]
      .map((part) => decodeXml(part[1]))
      .join("");
    return { bold, italic, href, text };
  });
}

const unzip = unzipDocx(readFileSync(DOC));
const xml = unzip["word/document.xml"].toString("utf8");
const rels = unzip["word/_rels/document.xml.rels"].toString("utf8");
const relMap = {};
for (const match of rels.matchAll(/Id="([^"]+)"[^>]*Target="([^"]+)"/g)) relMap[match[1]] = decodeXml(match[2]);
const body = xml.match(/<w:body[\s\S]*<\/w:body>/)[0];
const lines = [];
const chars = new Map();
let index = 0;
for (const block of body.split(/<w:p[ >]/).slice(1)) {
  index += 1;
  const images = [...block.matchAll(/r:embed="([^"]+)"/g)];
  const runs = [];
  const pattern = /<w:hyperlink[^>]*r:id="([^"]+)"[^>]*>([\s\S]*?)<\/w:hyperlink>/g;
  let last = 0;
  for (const match of block.matchAll(pattern)) {
    runs.push(...runsOf(block.slice(last, match.index)));
    runs.push(...runsOf(match[2], relMap[match[1]] || match[1]));
    last = match.index + match[0].length;
  }
  runs.push(...runsOf(block.slice(last)));
  const text = runs.map((r) => r.text).join("");
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp > 127) chars.set(cp, (chars.get(cp) || 0) + 1);
  }
  const interesting =
    runs.some((r) => r.href) ||
    text.includes("Useful") ||
    text.includes("Touring") ||
    text.includes("Instagram") ||
    text.includes("Follow") ||
    text.includes("Real Travel") ||
    /\s{2,}/.test(text) ||
    text.includes("\n");
  if (!interesting) continue;
  lines.push(`\nP${index}`);
  for (const run of runs) {
    if (!run.text) continue;
    const codes = [...run.text].filter((ch) => ch.codePointAt(0) > 127 || ch === "'" || ch === '"' || ch === "\n").map((ch) => `${ch === "\n" ? "\\n" : ch}:${ch.codePointAt(0).toString(16)}`).join(" ");
    lines.push(`  ${run.bold ? "B" : "-"}${run.italic ? "I" : "-"} ${run.href || ""} | ${JSON.stringify(run.text)}${codes ? ` [${codes}]` : ""}`);
  }
}
lines.push("\nNONASCII");
for (const [cp, count] of [...chars.entries()].sort((a, b) => a[0] - b[0])) {
  lines.push(`U+${cp.toString(16).toUpperCase()} ${String.fromCodePoint(cp)} x${count}`);
}
writeFileSync(OUT, lines.join("\n"), "utf8");
console.log(`wrote ${lines.length} lines`);
