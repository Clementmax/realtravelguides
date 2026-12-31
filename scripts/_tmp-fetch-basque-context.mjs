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
  "C:\\Users\\carol\\.grok\\agent-host-daemon\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\basque";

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
  .limit(6);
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
  bodyStart: (post.body || "").slice(0, 1800),
  bodyEnd: (post.body || "").slice(-1800),
}));
writeFileSync(path.join(out, "recent-summary.json"), JSON.stringify(summary, null, 2));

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

const existing = (allSlugs || []).find(
  (row) => row.slug === "london-to-san-sebastian-and-bilbao-by-train"
);
console.log(`recent ${posts.length}`);
console.log(`places ${known.size}`);
console.log(`slugs ${(allSlugs || []).length}`);
console.log(`existing ${existing ? "yes" : "no"}`);
console.log(`cats ${(cats || []).map((c) => c.slug).join(",")}`);
for (const post of posts) {
  console.log(`${post.published_at}\t${post.slug}\t${(post.categories || []).join(",")}\tcover=${post.cover}`);
}
