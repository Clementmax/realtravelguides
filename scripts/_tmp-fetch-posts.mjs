import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { writeFileSync } from "node:fs";

dotenv.config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("missing credentials");
  process.exit(1);
}

const supabase = createClient(url, key);
const out =
  "C:\\Users\\carol\\AppData\\Local\\Cursor\\AgentStores\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\xmas";

function quoteStats(text) {
  const chars = {
    curlyAp: (text.match(/\u2019/g) || []).length,
    straightAp: (text.match(/'/g) || []).length,
    curlyDqL: (text.match(/\u201C/g) || []).length,
    curlyDqR: (text.match(/\u201D/g) || []).length,
    straightDq: (text.match(/"/g) || []).length,
    en: (text.match(/\u2013/g) || []).length,
    em: (text.match(/\u2014/g) || []).length,
  };
  return chars;
}

function tags(html) {
  const names = ["h1", "h2", "h3", "h4", "p", "figure", "figcaption", "ul", "ol", "table", "em", "strong", "br"];
  const counts = {};
  for (const name of names) counts[name] = (html.match(new RegExp(`<${name}\\b`, "gi")) || []).length;
  return counts;
}

const { data: cats, error: catError } = await supabase.from("categories").select("slug,label").order("slug");
if (catError) throw new Error(catError.message);
writeFileSync(`${out}\\categories.json`, JSON.stringify(cats, null, 2));

const { data: posts, error } = await supabase
  .from("posts")
  .select("slug,title,excerpt,categories,places,cover,images,published_at,read_minutes,body")
  .order("published_at", { ascending: false })
  .limit(8);
if (error) throw new Error(error.message);

const summary = posts.map((post) => ({
  slug: post.slug,
  title: post.title,
  excerptLen: (post.excerpt || "").length,
  excerpt: post.excerpt,
  categories: post.categories,
  places: post.places,
  cover: post.cover,
  images: post.images,
  published_at: post.published_at,
  read_minutes: post.read_minutes,
  tags: tags(post.body || ""),
  quotes: quoteStats(post.body || ""),
  bodyLen: (post.body || "").length,
}));
writeFileSync(`${out}\\recent-summary.json`, JSON.stringify(summary, null, 2));

const frec = posts.find((post) => post.slug === "munich-to-milan-and-rome-by-frecciarossa");
if (frec) {
  const body = frec.body || "";
  writeFileSync(`${out}\\frec-start.html`, body.slice(0, 4000));
  writeFileSync(`${out}\\frec-end.html`, body.slice(-5000));
}

const shorter = posts.find(
  (post) =>
    post.slug !== "munich-to-milan-and-rome-by-frecciarossa" &&
    (post.body || "").length < 25000 &&
    (post.body || "").includes("<h2")
);
const city = shorter || posts[1];
if (city) {
  writeFileSync(`${out}\\city-slug.txt`, `${city.slug}\n${city.title}\n${(city.body || "").length}`);
  writeFileSync(`${out}\\city-start.html`, (city.body || "").slice(0, 3500));
  writeFileSync(`${out}\\city-end.html`, (city.body || "").slice(-4000));
}

const { data: placeRows, error: placeError } = await supabase.from("posts").select("places");
if (placeError) throw new Error(placeError.message);
const known = new Set();
for (const row of placeRows || []) for (const place of row.places || []) known.add(place);
writeFileSync(`${out}\\places.txt`, [...known].sort().join("\n"));

const wanted = "europes-most-magical-christmas-markets-to-visit-by-train";
const { data: existing } = await supabase.from("posts").select("slug").eq("slug", wanted).maybeSingle();
console.log(`recent ${posts.length}`);
console.log(`places ${known.size}`);
console.log(`slug taken ${Boolean(existing)}`);
console.log(`city ${city?.slug || "none"}`);
