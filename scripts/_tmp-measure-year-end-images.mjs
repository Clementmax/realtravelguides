import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const folder =
  "public/images/blog/europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027";
for (const file of readdirSync(folder).sort()) {
  const dest = path.join(folder, file);
  const meta = await sharp(dest).metadata();
  console.log(`${file}\t${statSync(dest).size}B\t${meta.width}x${meta.height}\t${meta.format}`);
}
