import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
const { data, error } = await supabase.from("posts").select("slug,places,categories,published_at");
if (error) throw new Error(error.message);

const retired = new Set([
  "summer-in-venice-what-to-do-if-you-missed-the-bezos-wedding-and-why-you-re-better-off",
  "truffle-season-in-italy-white-vs-black-where-to-hunt-taste-in-2025",
  "tuscany-umbria-autumn-food-festivals-2025-chestnuts-chocolate-truffles-by-train",
  "venice-in-autumn-at-the-biennale-2025-where-to-eat-stay-near-the-pavilions",
]);

for (const tag of ["florence", "matera", "bari", "cadiz", "lugano", "san-marino", "spain"]) {
  const hits = data.filter((row) => (row.places || []).includes(tag) || (tag === "spain" && (row.categories || []).includes("spain")));
  console.log(`TAG ${tag} count=${hits.length}`);
  for (const row of hits) {
    const flags = [];
    if (retired.has(row.slug)) flags.push("retired");
    if (row.slug.endsWith("-1")) flags.push("unlisted?");
    console.log(`  ${row.slug} places=${JSON.stringify(row.places)} cats=${JSON.stringify(row.categories)} ${flags.join(",")}`);
  }
}
