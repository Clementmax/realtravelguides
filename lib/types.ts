export type ManagedPostImage = {
  src: string;
  alt: string;
  caption?: string | null;
};

export type Author = {
  slug: string;
  name: string;
  photo: string;
  short_bio: string;
  full_bio: string[];
  contact_email: string;
};

export type Book = {
  slug: string;
  title: string;
  author_slug: string;
  cover: string;
  tagline: string;
  description: string;
  highlights: string[];
  amazon_url: string;
};

/** Card, search, sitemap, and Continue Exploring fields. No article body. */
export type PostListing = {
  slug: string;
  title: string;
  excerpt: string;
  cover: string;
  categories: string[];
  /** Saved place tags, such as a town, a broad region, or a railway route. */
  places?: string[] | null;
  read_minutes: number;
  published_at: string;
  /** Set when article content changes. Sitemap lastmod uses this when present. */
  content_updated_at?: string | null;
};

export type Post = PostListing & {
  body: string;
  video_url?: string | null;
  images?: ManagedPostImage[] | null;
};

export type Category = string;

export type CategoryRecord = {
  slug: string;
  label: string;
};

export function slugifyCategory(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");
}
