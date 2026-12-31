import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { inflateRawSync } from "node:zlib";
import sharp from "sharp";

const DOC =
  "C:\\Users\\carol\\OneDrive\\KPI\\REAL TRAVEL GUIDES\\BLOG CONTENT\\London to San Sebastián and Bilbao by Train.docx";
const OUT =
  "C:\\Users\\carol\\.grok\\agent-host-daemon\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\basque";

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
    if (name && !name.endsWith("/")) {
      files[name] = method === 0 ? data : inflateRawSync(data);
    }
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
    const italic = /<w:i\/>|<w:i w:val="(1|true|on)"\/>/.test(props);
    const text = [
      ...run
        .replace(/<w:br\b[^>]*\/?>/g, "\n")
        .replace(/<w:tab\/>/g, "\t")
        .matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g),
    ]
      .map((part) => decodeXml(part[1]))
      .join("");
    return { bold, italic, href, text };
  });
}

const buffer = readFileSync(DOC);
const unzip = unzipDocx(buffer);
mkdirSync(path.join(OUT, "raw"), { recursive: true });

const names = Object.keys(unzip);
writeFileSync(path.join(OUT, "files.txt"), names.join("\n"), "utf8");

const xml = unzip["word/document.xml"].toString("utf8");
writeFileSync(path.join(OUT, "document.xml"), xml, "utf8");
const rels = unzip["word/_rels/document.xml.rels"].toString("utf8");
const relMap = {};
for (const match of rels.matchAll(
  /Id="([^"]+)"[^>]*Target="([^"]+)"|Target="([^"]+)"[^>]*Id="([^"]+)"/g
)) {
  if (match[1]) relMap[match[1]] = decodeXml(match[2]);
  else relMap[match[4]] = decodeXml(match[3]);
}
writeFileSync(
  path.join(OUT, "rels.txt"),
  Object.entries(relMap)
    .map(([k, v]) => `${k}\t${v}`)
    .join("\n"),
  "utf8"
);

const styles = unzip["word/styles.xml"]?.toString("utf8") || "";
const styleLines = [];
for (const match of styles.matchAll(/<w:style[^>]*w:styleId="([^"]+)"[\s\S]*?<\/w:style>/g)) {
  const id = match[1];
  const block = match[0];
  const name = (block.match(/<w:name w:val="([^"]+)"/) || [])[1] || "";
  styleLines.push(`${id}\t${name}`);
}
writeFileSync(path.join(OUT, "styles.txt"), styleLines.join("\n"), "utf8");

const body = xml.match(/<w:body[\s\S]*<\/w:body>/)[0];
const lines = [];
const runDump = [];
let index = 0;
const imageJobs = [];

for (const block of body.split(/<w:p[ >]/).slice(1)) {
  index += 1;
  const style = (block.match(/<w:pStyle w:val="([^"]+)"/) || [])[1] || "";
  const images = [...block.matchAll(/r:embed="([^"]+)"/g)].map(
    (match) => relMap[match[1]] || match[1]
  );
  const docPr = [
    ...block.matchAll(
      /<wp:docPr[^>]*name="([^"]*)"[^>]*descr="([^"]*)"|<wp:docPr[^>]*descr="([^"]*)"[^>]*name="([^"]*)"/g
    ),
  ].map((m) => ({
    name: m[1] || m[4] || "",
    descr: m[2] || m[3] || "",
  }));
  const runs = [];
  const pattern = /<w:hyperlink[^>]*r:id="([^"]+)"[^>]*>([\s\S]*?)<\/w:hyperlink>/g;
  let last = 0;
  for (const match of block.matchAll(pattern)) {
    runs.push(...runsOf(block.slice(last, match.index)));
    runs.push(...runsOf(match[2], relMap[match[1]] || match[1]));
    last = match.index + match[0].length;
  }
  runs.push(...runsOf(block.slice(last)));
  const text = runs.map((run) => run.text).join("");
  const collapsed = text.replace(/[ \t]+/g, " ").replace(/\n+/g, " / ").trim();
  if (!collapsed && !images.length) continue;
  const flags = [];
  if (style) flags.push(`style=${style}`);
  const textual = runs.filter((run) => run.text.trim());
  if (textual.length && textual.every((run) => run.bold)) flags.push("ALLBOLD");
  else if (textual.some((run) => run.bold)) flags.push("MIXEDBOLD");
  if (textual.some((run) => run.italic)) flags.push("ITALIC");
  const links = [...new Set(runs.filter((r) => r.href).map((r) => r.href))];
  if (links.length) flags.push(`links=${links.join(" | ")}`);
  if (images.length) flags.push(`images=${images.join(",")}`);
  if (docPr.length)
    flags.push(`docPr=${docPr.map((d) => `${d.name} :: ${d.descr}`).join(" || ")}`);
  lines.push(`P${String(index).padStart(3, "0")} [${flags.join("; ")}] ${collapsed}`);
  runDump.push(`=== P${String(index).padStart(3, "0")} style=${style} ===`);
  for (const run of runs) {
    if (!run.text && !run.href) continue;
    runDump.push(
      `  bold=${run.bold} italic=${run.italic} href=${run.href || ""} text=${JSON.stringify(run.text)}`
    );
  }
  for (const target of images) {
    imageJobs.push({ para: index, target });
  }
}

writeFileSync(path.join(OUT, "paragraphs.txt"), lines.join("\n"), "utf8");
writeFileSync(path.join(OUT, "runs.txt"), runDump.join("\n"), "utf8");

const saved = [];
let n = 0;
for (const job of imageJobs) {
  n += 1;
  const key = job.target.startsWith("word/")
    ? job.target
    : `word/${job.target.replace(/^\//, "")}`;
  const data = unzip[key] || unzip[job.target];
  if (!data) {
    saved.push(`MISSING ${job.target}`);
    continue;
  }
  const ext = path.extname(key) || ".bin";
  const file = `img-${String(n).padStart(2, "0")}${ext}`;
  const dest = path.join(OUT, "raw", file);
  writeFileSync(dest, data);
  const meta = await sharp(data, { failOn: "none" }).rotate().metadata();
  saved.push(
    `${file}\tpara=${job.para}\t${job.target}\t${data.length}B\t${meta.width}x${meta.height}\tformat=${meta.format}\torientation=${meta.orientation || ""}`
  );
}
writeFileSync(path.join(OUT, "images.txt"), saved.join("\n"), "utf8");
console.log(`paragraphs ${lines.length}`);
console.log(`images ${imageJobs.length}`);
console.log(`docx entries ${names.length}`);
console.log(`out ${OUT}`);
