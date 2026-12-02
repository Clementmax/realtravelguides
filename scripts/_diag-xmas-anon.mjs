import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { writeFileSync } from "node:fs";

dotenv.config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !anon) {
  console.error("missing anon credentials");
  process.exit(1);
}

const supabase = createClient(url, anon);
const SLUG = "europes-most-magical-christmas-markets-to-visit-by-train";
const TITLE = "Europe's Most Magical Christmas Markets to Visit by Train";

const { data: listing, error: listingError } = await supabase
  .from("posts")
  .select("slug, title, excerpt, cover, categories, places, read_minutes, published_at")
  .eq("slug", SLUG)
  .maybeSingle();

const { data: full, error: fullError } = await supabase
  .from("posts")
  .select("slug, title, excerpt, cover, categories, places, read_minutes, published_at, body, video_url, images")
  .eq("slug", SLUG)
  .maybeSingle();

const pages = [
  `https://www.realtravelguides.com/post/${SLUG}`,
  "https://www.realtravelguides.com/",
  "https://www.realtravelguides.com/journeysbyrail",
  "https://www.realtravelguides.com/journeysbyrail/categories/culture",
  "https://www.realtravelguides.com/journeysbyrail/categories/italy",
  "https://www.realtravelguides.com/sitemap.xml",
];

function snippet(text, needle, width = 140) {
  const at = text.indexOf(needle);
  if (at < 0) return null;
  const start = Math.max(0, at - 80);
  return text.slice(start, at + needle.length + width).replace(/\s+/g, " ");
}

const live = [];
for (const page of pages) {
  const res = await fetch(page, { redirect: "manual", headers: { "user-agent": "rtg-diag/1.0" } });
  const text = await res.text();
  const headers = {};
  for (const name of [
    "age",
    "cache-control",
    "x-vercel-cache",
    "x-vercel-id",
    "x-nextjs-cache",
    "x-matched-path",
    "last-modified",
    "etag",
  ]) {
    const value = res.headers.get(name);
    if (value) headers[name] = value;
  }
  live.push({
    url: page,
    status: res.status,
    hasSlug: text.includes(SLUG),
    hasTitle: text.includes(TITLE),
    titleTag: (text.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || null,
    slugSnippet: snippet(text, SLUG),
    titleSnippet: snippet(text, TITLE),
    notFoundCopy: text.includes("This page could not be found") || text.includes("Page not found") || text.includes("404"),
    headers,
  });
}

const report = {
  nowUtc: new Date().toISOString(),
  anonListingError: listingError ? listingError.message : null,
  anonFullError: fullError ? fullError.message : null,
  anonListing: listing
    ? {
        slug: listing.slug,
        title: listing.title,
        published_at: listing.published_at,
        categories: listing.categories,
        placesCount: (listing.places || []).length,
        cover: listing.cover,
        read_minutes: listing.read_minutes,
        excerptLen: (listing.excerpt || "").length,
      }
    : null,
  anonFull: full
    ? {
        bodyLen: (full.body || "").length,
        images: full.images,
        video_url: full.video_url,
      }
    : null,
  live,
};

const dest =
  "C:\\Users\\carol\\AppData\\Local\\Cursor\\AgentStores\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\diag-xmas-anon.json";
writeFileSync(dest, JSON.stringify(report, null, 2));
console.log(`anon listing ${Boolean(listing)} full ${Boolean(full)} body ${full ? (full.body || "").length : 0}`);
console.log(`listingErr ${report.anonListingError || "none"} fullErr ${report.anonFullError || "none"}`);
for (const row of live) {
  console.log(`${row.status} age=${row.headers.age || "-"} cache=${row.headers["x-vercel-cache"] || "-"} slug=${row.hasSlug} title=${row.hasTitle} ${row.url}`);
}
