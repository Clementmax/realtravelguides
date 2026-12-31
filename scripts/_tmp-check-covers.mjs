import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const { data, error } = await supabase
  .from("posts")
  .select("slug,cover,published_at")
  .order("published_at", { ascending: false })
  .limit(20);
if (error) throw new Error(error.message);
for (const row of data || []) {
  console.log(`${row.published_at}\t${row.slug}\t${row.cover}`);
}

const { data: storageCover } = await supabase
  .from("posts")
  .select("slug,cover")
  .ilike("cover", "%supabase%")
  .limit(5);
console.log("\nstorage covers:");
for (const row of storageCover || []) console.log(`${row.slug}\t${row.cover}`);

const { data: localCover } = await supabase
  .from("posts")
  .select("slug,cover")
  .ilike("cover", "/images/%")
  .limit(8);
console.log("\nlocal covers:");
for (const row of localCover || []) console.log(`${row.slug}\t${row.cover}`);
