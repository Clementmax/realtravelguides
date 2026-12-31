import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const { data, error } = await supabase
  .from("posts")
  .select("slug,body,cover")
  .eq("slug", "madrid-to-bordeaux-by-train-5-days-across-spain-and-france")
  .maybeSingle();
if (error) throw new Error(error.message);
const body = data?.body || "";
const imgs = [...body.matchAll(/<img\b[^>]*>/gi)].slice(0, 3).map((m) => m[0]);
console.log(`cover=${data?.cover}`);
console.log(`imgCount=${(body.match(/<img\b/gi) || []).length}`);
for (const img of imgs) console.log(img);
console.log("---START---");
console.log(body.slice(0, 1200));
