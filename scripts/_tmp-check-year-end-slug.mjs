import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const slug = "europe-by-train-10-exciting-rail-journeys-to-look-forward-to-in-2027";
const { data, error } = await supabase.from("posts").select("slug").eq("slug", slug).maybeSingle();
if (error) throw new Error(error.message);
console.log(`slug taken: ${Boolean(data)}`);

const { data: books, error: bookError } = await supabase.from("books").select("slug,title");
if (bookError) throw new Error(bookError.message);
for (const book of books || []) console.log(`book ${book.slug}\t${book.title}`);
