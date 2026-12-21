import { normalizePostSlug } from "@/lib/slug";

/**
 * Retired articles stay in Supabase. Direct requests return 410.
 * Listings, search, sitemap, and Continue Exploring leave them out.
 */
export const RETIRED_POST_SLUGS = [
  "summer-in-venice-what-to-do-if-you-missed-the-bezos-wedding-and-why-you-re-better-off",
  "truffle-season-in-italy-white-vs-black-where-to-hunt-taste-in-2025",
  "tuscany-umbria-autumn-food-festivals-2025-chestnuts-chocolate-truffles-by-train",
  "venice-in-autumn-at-the-biennale-2025-where-to-eat-stay-near-the-pavilions",
  "summer-festivals-in-tuscany-umbria-july-august-all-reachable-by-train",
] as const;

const RETIRED_POST_SLUG_SET = new Set(
  RETIRED_POST_SLUGS.map((slug) => normalizePostSlug(slug))
);

export function isRetiredPostSlug(slug: string | null | undefined): boolean {
  if (!slug) return false;
  return RETIRED_POST_SLUG_SET.has(normalizePostSlug(slug));
}
