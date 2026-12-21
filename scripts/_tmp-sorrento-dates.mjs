import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
const { data, error } = await supabase
  .from("posts")
  .select("slug, title, excerpt, body, images")
  .eq("slug", "sorrento-weekend-spring-2026-how-to-plan-the-perfect-coastal-escape-by-train")
  .maybeSingle();
if (error) throw new Error(error.message);
const body = data.body;
for (const needle of ["2026", "Spring", "spring", "Summer 2026", "summer 2026"]) {
  let i = 0;
  while ((i = body.indexOf(needle, i)) !== -1) {
    console.log(needle, JSON.stringify(body.slice(Math.max(0, i - 60), i + needle.length + 60)));
    i += needle.length;
  }
}
console.log("EXCERPT", data.excerpt);
