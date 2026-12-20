import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { writeFileSync } from "node:fs";
import path from "node:path";

dotenv.config({ path: "C:\\Users\\carol\\OneDrive\\Documents\\realtravelguides\\.env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("missing credentials");
  process.exit(1);
}

const supabase = createClient(url, key);
const out =
  "C:\\Users\\carol\\AppData\\Local\\Cursor\\AgentStores\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\year-end";

function tags(html) {
  const names = [
    "h1",
    "h2",
    "h3",
    "h4",
    "p",
    "figure",
    "figcaption",
    "ul",
    "ol",
    "table",
    "em",
    "strong",
    "br",
  ];
  const counts = {};
  for (const name of names)
    counts[name] = (html.match(new RegExp(`<${name}\\b`, "gi")) || []).length;
  return counts;
}

const { data: cats, error: catError } = await supabase
  .from("categories")
  .select("slug,label")
  .order("slug");
if (catError) throw new Error(catError.message);
writeFileSync(path.join(out, "categories.json"), JSON.stringify(cats, null, 2));

const { data: posts, error } = await supabase
  .from("posts")
  .select(
    "slug,title,excerpt,categories,places,cover,images,published_at,read_minutes,body"
  )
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
  bodyLen: (post.body || "").length,
}));
writeFileSync(path.join(out, "recent-summary.json"), JSON.stringify(summary, null, 2));

const xmas = posts.find(
  (post) => post.slug === "europes-most-magical-christmas-markets-to-visit-by-train"
);
if (xmas) {
  writeFileSync(path.join(out, "xmas-start.html"), (xmas.body || "").slice(0, 5000));
  writeFileSync(path.join(out, "xmas-end.html"), (xmas.body || "").slice(-6000));
  writeFileSync(path.join(out, "xmas-full.html"), xmas.body || "");
}

const frec = posts.find(
  (post) => post.slug === "munich-to-milan-and-rome-by-frecciarossa"
);
if (frec) {
  writeFileSync(path.join(out, "frec-start.html"), (frec.body || "").slice(0, 4000));
  writeFileSync(path.join(out, "frec-end.html"), (frec.body || "").slice(-5000));
}

const { data: allSlugs, error: slugError } = await supabase.from("posts").select("slug,title");
if (slugError) throw new Error(slugError.message);
writeFileSync(
  path.join(out, "all-slugs.txt"),
  (allSlugs || [])
    .map((row) => `${row.slug}\t${row.title}`)
    .sort()
    .join("\n")
);

const { data: placeRows, error: placeError } = await supabase.from("posts").select("places");
if (placeError) throw new Error(placeError.message);
const known = new Set();
for (const row of placeRows || []) for (const place of row.places || []) known.add(place);
writeFileSync(path.join(out, "places.txt"), [...known].sort().join("\n"));

console.log(`recent ${posts.length}`);
console.log(`places ${known.size}`);
console.log(`slugs ${(allSlugs || []).length}`);
console.log(`xmas ${Boolean(xmas)}`);
console.log(`frec ${Boolean(frec)}`);
console.log(`cats ${(cats || []).map((c) => c.slug).join(",")}`);
