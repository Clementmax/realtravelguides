import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
const { data, error } = await supabase
  .from("posts")
  .select("body, excerpt")
  .eq("slug", "5-must-visit-summer-food-markets-in-italy-all-accessible-by-train")
  .maybeSingle();
if (error) throw new Error(error.message);
const i = data.body.indexOf("If you");
console.log(JSON.stringify(data.body.slice(i, i + 220)));
