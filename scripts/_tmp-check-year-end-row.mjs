import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("missing credentials");
  process.exit(1);
}

const supabase = createClient(url, key);
const slug = "europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027";
const { data, error } = await supabase
  .from("posts")
  .select("slug,title,categories,places,cover,images,published_at,read_minutes,excerpt")
  .eq("slug", slug)
  .maybeSingle();
if (error) throw new Error(error.message);
if (!data) {
  console.log("ROW missing");
  process.exit(0);
}
console.log(`slug: ${data.slug}`);
console.log(`title: ${data.title}`);
console.log(`categories: ${(data.categories || []).join(", ")}`);
console.log(`places: ${(data.places || []).join(", ")}`);
console.log(`cover: ${data.cover}`);
console.log(`images: ${JSON.stringify(data.images)}`);
console.log(`published_at: ${data.published_at}`);
console.log(`read_minutes: ${data.read_minutes}`);
console.log(`excerpt: ${data.excerpt}`);
