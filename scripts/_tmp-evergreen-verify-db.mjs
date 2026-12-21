import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { readFileSync } from "node:fs";

dotenv.config({ path: ".env.local" });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const backup = JSON.parse(readFileSync("reports/evergreen-backup.json", "utf8"));
const retiredBackup = JSON.parse(readFileSync("reports/summer-festivals-retire-backup.json", "utf8"));

const { data, error } = await supabase
  .from("posts")
  .select("slug, title, excerpt, body, images, places, categories");
if (error) throw new Error(error.message);

const palio = data.find((r) => r.slug === "the-palio-dei-rioni-castiglion-fiorentino-s-fiercest-tradition");
console.log("PALIO title", palio.title);
console.log("PALIO Porta Romano", (palio.body.match(/Porta Romano/g) || []).length);
console.log("PALIO Porta Romana", (palio.body.match(/Porta Romana/g) || []).length);
console.log("PALIO 2026", (palio.body.match(/2026/g) || []).length);
for (const m of palio.body.matchAll(/Porta Roman[oa][^<]{0,60}/g)) console.log(" ", m[0]);

const puy = data.find((r) => r.slug === "le-puy-en-velay-by-train-a-wild-spiritual-escape-in-spring");
console.log("PUY title", puy.title);
console.log("PUY slug", puy.slug);

const retired = data.find((r) => r.slug === retiredBackup.slug);
console.log("RETIRED still stored", Boolean(retired));
console.log("RETIRED unchanged", retired.title === retiredBackup.title && retired.body === retiredBackup.body);
console.log("RETIRED places", JSON.stringify(retired.places));

const untouched = [
  "europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027",
  "munich-to-milan-and-rome-by-frecciarossa",
  "5-easy-day-trips-from-bordeaux-by-trainwine-villages-atlantic-air-medieval-streets",
  "spoleto-by-train",
  "nantes-the-atlantic-coast-in-spring-a-perfect-car-free-escape",
];
for (const slug of untouched) {
  const row = data.find((r) => r.slug === slug);
  console.log("UNTOUCHED", slug, row.title);
}

const RETIRE = retiredBackup.slug;
const TITLE = "Summer Festivals in Tuscany";
for (const row of data) {
  if (row.slug === RETIRE) continue;
  const blob = `${row.title}\n${row.excerpt || ""}\n${row.body || ""}`;
  if (blob.includes(RETIRE) || blob.includes(TITLE)) {
    console.log("BODY REF", row.slug);
  }
}

for (const post of backup.posts) {
  const row = data.find((r) => r.slug === post.slug);
  if (!row) throw new Error("missing " + post.slug);
  if (row.slug !== post.slug) throw new Error("slug changed " + post.slug);
}
console.log("all edit slugs unchanged");
console.log("backup count", backup.count);
