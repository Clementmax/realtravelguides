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
const { data, error } = await supabase.from("posts").select("slug,content_updated_at").limit(1);
if (error) {
  console.log(`column_query_error ${error.message}`);
  process.exit(0);
}
console.log(`column_query_ok rows ${data?.length ?? 0}`);
console.log(`sample_has_field ${data?.[0] ? Object.prototype.hasOwnProperty.call(data[0], "content_updated_at") : false}`);
