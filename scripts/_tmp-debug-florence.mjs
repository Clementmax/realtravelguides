import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { pathToFileURL } from "node:url";

dotenv.config({ path: ".env.local" });

const outDir =
  "C:/Users/carol/AppData/Local/Cursor/AgentStores/cursor_agent_stores/17dbfeb3-7e67-422b-a778-4e259b224abe/files/compiled-related";
const { selectContinueExploring, selectRelatedPosts } = await import(
  pathToFileURL(`${outDir}/related-posts.js`).href
);
const { normalizePostSlug } = await import(pathToFileURL(`${outDir}/slug.js`).href);
const { isRetiredPostSlug } = await import(pathToFileURL(`${outDir}/retired-posts.js`).href);

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
const { data, error } = await supabase
  .from("posts")
  .select("slug,title,categories,places,published_at");
if (error) throw new Error(error.message);

const listing = data.filter((post) => {
  const slug = normalizePostSlug(post.slug);
  return slug !== "porto-ercole-weekend-getaway-beaches-forts-from-rome-by-train-1" && !isRetiredPostSlug(slug);
});

const current = listing.find((p) => p.slug === "48-hours-in-florence-this-autumn");
console.log("current", current);
const primary = selectRelatedPosts(current, listing, 6);
console.log("primary", primary.map((p) => p.slug));
const related = selectContinueExploring(current, listing);
console.log("continue", related.map((p) => p.slug));
