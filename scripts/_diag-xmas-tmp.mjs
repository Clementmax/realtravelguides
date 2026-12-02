import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { writeFileSync } from "node:fs";

dotenv.config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("missing credentials");
  process.exit(1);
}

const supabase = createClient(url, key);
const SLUG = "europes-most-magical-christmas-markets-to-visit-by-train";
const OUT =
  "C:\\Users\\carol\\AppData\\Local\\Cursor\\AgentStores\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\diag-xmas.json";

const { data: row, error: rowError } = await supabase.from("posts").select("*").eq("slug", SLUG).maybeSingle();

const { count, error: countError } = await supabase
  .from("posts")
  .select("slug", { count: "exact", head: true });

const { data: newest, error: newestError } = await supabase
  .from("posts")
  .select("slug,title,published_at,categories")
  .order("published_at", { ascending: false })
  .limit(15);

const { data: likeRows, error: likeError } = await supabase
  .from("posts")
  .select("slug,title,published_at")
  .ilike("slug", "%christmas%");

const { data: titleRows, error: titleError } = await supabase
  .from("posts")
  .select("slug,title,published_at")
  .ilike("title", "%Christmas%");

function summarise(post) {
  if (!post) return null;
  const body = post.body || "";
  const keys = Object.keys(post).filter((k) => k !== "body");
  const meta = {};
  for (const k of keys) meta[k] = post[k];
  return {
    columns: Object.keys(post),
    meta,
    bodyPresent: body.length > 0,
    bodyLen: body.length,
    bodyStarts: body.slice(0, 160),
  };
}

const report = {
  nowUtc: new Date().toISOString(),
  rowError: rowError ? { message: rowError.message, code: rowError.code } : null,
  exists: Boolean(row),
  row: summarise(row),
  countError: countError ? countError.message : null,
  publishedCount: count,
  newestError: newestError ? newestError.message : null,
  newest: newest || [],
  slugInNewest: (newest || []).some((p) => p.slug === SLUG),
  likeError: likeError ? likeError.message : null,
  christmasSlugs: likeRows || [],
  titleError: titleError ? titleError.message : null,
  christmasTitles: titleRows || [],
};

writeFileSync(OUT, JSON.stringify(report, null, 2));
console.log(`exists ${report.exists}`);
console.log(`count ${report.publishedCount}`);
console.log(`slugInNewest ${report.slugInNewest}`);
console.log(`christmasSlugs ${(report.christmasSlugs || []).map((r) => r.slug).join(" | ") || "none"}`);
console.log(`christmasTitles ${(report.christmasTitles || []).map((r) => r.slug).join(" | ") || "none"}`);
console.log(`rowError ${report.rowError ? report.rowError.message : "none"}`);
if (report.row) {
  console.log(`published_at ${report.row.meta.published_at}`);
  console.log(`categories ${(report.row.meta.categories || []).join(",")}`);
  console.log(`places ${(report.row.meta.places || []).join(",")}`);
  console.log(`cover ${report.row.meta.cover}`);
  console.log(`bodyLen ${report.row.bodyLen}`);
  console.log(`columns ${report.row.columns.join(",")}`);
}
if (report.newest) {
  for (const post of report.newest) console.log(`newest ${post.published_at} ${post.slug}`);
}
