import { normalizePostSlug } from "@/lib/slug";

/**
 * Merged articles stay in Supabase. Direct requests permanently redirect
 * to the surviving post. Listings, search, sitemap, and Continue Exploring
 * leave the old slugs out.
 */
export const MERGED_POST_REDIRECTS = [
  {
    from: "genoa-italy-s-underrated-maritime-gem",
    to: "genoa-italy-s-grand-maritime-city-of-palaces-and-hidden-streets",
  },
  {
    from: "orvieto-day-trip-by-train-medieval-charm-between-rome-florence",
    to: "orvieto-italy-s-dramatic-hill-town-above-the-umbrian-plains",
  },
  {
    from: "a-perfect-weekend-in-nantes-by-train-creative-energy-river-light-atlantic-flavours",
    to: "nantes-the-atlantic-coast-in-spring-a-perfect-car-free-escape",
  },
  {
    from: "a-weekend-in-naples-culture-chaos-culinary-magic",
    to: "naples-in-spring-a-foodie-weekend-by-train",
  },
  {
    from: "hidden-day-trips-from-venice-by-train-explore-the-veneto-beyond-the-crowds",
    to: "5-easy-day-trips-from-venice-by-train",
  },
  {
    from: "walking-the-cinque-terre-portofino-trails-trains-coastline",
    to: "cinque-terre-by-train-in-spring-best-places-to-visit-travel-tips-walks-where-to-stay",
  },
  {
    from: "day-trips-from-milan-by-train-lakes-hill-towns-easy-escapes",
    to: "5-easy-day-trips-from-milan-by-train",
  },
  {
    from: "summer-day-trips-from-naples-by-train-cool-escapes-hidden-gems",
    to: "5-easy-day-trips-from-naples-by-train",
  },
] as const;

const MERGED_POST_REDIRECT_MAP = new Map(
  MERGED_POST_REDIRECTS.map(({ from, to }) => [
    normalizePostSlug(from),
    normalizePostSlug(to),
  ])
);

export function mergedPostRedirectTarget(
  slug: string | null | undefined
): string | undefined {
  if (!slug) return undefined;
  return MERGED_POST_REDIRECT_MAP.get(normalizePostSlug(slug));
}

export function isMergedPostSlug(slug: string | null | undefined): boolean {
  return Boolean(mergedPostRedirectTarget(slug));
}
