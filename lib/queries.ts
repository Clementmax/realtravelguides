import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import { authors as seedAuthors } from "@/lib/seed-data/authors";
import { books as seedBooks } from "@/lib/seed-data/books";
import { posts as seedPosts } from "@/lib/seed-data/posts";
import { categories as seedCategories } from "@/lib/seed-data/categories";
import { Author, Book, Post, PostListing, CategoryRecord } from "@/lib/types";
import { normalizePostSlug } from "@/lib/slug";
import { stripMigratedPostChrome } from "@/lib/clean-post-body";
import { isMergedPostSlug } from "@/lib/merged-posts";
import { isRetiredPostSlug } from "@/lib/retired-posts";

// Categories, authors, and books stay on a 60-second cache. They are small,
// and the books and author pages still revalidate every minute.
//
// Article listings share one 30-minute cache. That select is the card,
// search, sitemap, and Continue Exploring fields only. It does not include
// body, images, or video_url. getPost() loads one full row by slug, including
// the body, and does not require that slug to already be in the listing cache.
// unstable_cache keeps generateMetadata and the page from repeating either
// fetch on every render. A cached listing miss must not hide a published row.
//
// A Supabase error is thrown from inside the cached function. unstable_cache
// stores a resolved return value only, so the failure is not saved as an empty
// list or as sample data. Sample categories, authors, books, and posts are
// returned only in local development when the Supabase URL and anon key are
// absent, and that branch stays outside the cache. Production throws if those
// credentials are missing. A successful empty collection stays empty. A
// successful single lookup with no row returns undefined so the page can call
// notFound().
const POST_REVALIDATE_SECONDS = 1800;

const POST_LISTING_COLUMNS =
  "slug, title, excerpt, cover, categories, places, read_minutes, published_at, content_updated_at";
const POST_FULL_COLUMNS = `${POST_LISTING_COLUMNS}, body, video_url, images`;

function devWithoutSupabase(): boolean {
  return process.env.NODE_ENV !== "production" && !supabase;
}

function supabaseQueryError(scope: string, error: { message?: string } | null): Error {
  const detail = error?.message?.trim();
  return new Error(detail ? `Supabase ${scope} failed: ${detail}` : `Supabase ${scope} failed`);
}

const fetchCategories = unstable_cache(
  async (): Promise<CategoryRecord[]> => {
    if (!supabase) {
      throw new Error("Supabase is not configured");
    }
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("label");
    if (error || data == null) {
      throw supabaseQueryError("categories", error);
    }
    return data as CategoryRecord[];
  },
  ["categories"],
  { revalidate: 60, tags: ["categories"] }
);

export async function getCategories(): Promise<CategoryRecord[]> {
  if (devWithoutSupabase()) return seedCategories;
  return fetchCategories();
}

export async function getCategoryLabelMap(): Promise<Record<string, string>> {
  const list = await getCategories();
  return Object.fromEntries(list.map((c) => [c.slug, c.label]));
}

const fetchAuthors = unstable_cache(
  async (): Promise<Author[]> => {
    if (!supabase) {
      throw new Error("Supabase is not configured");
    }
    const { data, error } = await supabase.from("authors").select("*");
    if (error || data == null) {
      throw supabaseQueryError("authors", error);
    }
    return data as Author[];
  },
  ["authors"],
  { revalidate: 60, tags: ["authors"] }
);

export async function getAuthors(): Promise<Author[]> {
  if (devWithoutSupabase()) return seedAuthors;
  return fetchAuthors();
}

export async function getAuthor(slug: string): Promise<Author | undefined> {
  const list = await getAuthors();
  return list.find((a) => a.slug === slug);
}

const fetchBooks = unstable_cache(
  async (): Promise<Book[]> => {
    if (!supabase) {
      throw new Error("Supabase is not configured");
    }
    const { data, error } = await supabase.from("books").select("*");
    if (error || data == null) {
      throw supabaseQueryError("books", error);
    }
    return data as Book[];
  },
  ["books"],
  { revalidate: 60, tags: ["books"] }
);

export async function getBooks(): Promise<Book[]> {
  if (devWithoutSupabase()) return seedBooks;
  return fetchBooks();
}

export async function getBook(slug: string): Promise<Book | undefined> {
  const list = await getBooks();
  return list.find((b) => b.slug === slug);
}

export async function getBooksByAuthor(authorSlug: string): Promise<Book[]> {
  const list = await getBooks();
  return list.filter((b) => b.author_slug === authorSlug);
}

function toPostListing(post: {
  slug: string;
  title: string;
  excerpt?: string | null;
  cover: string;
  categories?: string[] | null;
  places?: string[] | null;
  read_minutes: number;
  published_at: string;
  content_updated_at?: string | null;
}): PostListing {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt ?? "",
    cover: post.cover,
    categories: Array.isArray(post.categories) ? post.categories : [],
    places: Array.isArray(post.places) ? post.places : [],
    read_minutes: post.read_minutes,
    published_at: post.published_at,
    content_updated_at: post.content_updated_at ?? null,
  };
}

function toFullPost(post: Post): Post {
  return {
    ...post,
    ...toPostListing(post),
    body: stripMigratedPostChrome(post.body ?? ""),
  };
}

const fetchPostListings = unstable_cache(
  async (): Promise<PostListing[]> => {
    if (!supabase) {
      throw new Error("Supabase is not configured");
    }
    const { data, error } = await supabase
      .from("posts")
      .select(POST_LISTING_COLUMNS)
      .order("published_at", { ascending: false });
    if (error || data == null) {
      throw supabaseQueryError("post listing", error);
    }
    return (data as PostListing[]).map((post) => toPostListing(post));
  },
  ["posts", "listing-v2"],
  { revalidate: POST_REVALIDATE_SECONDS, tags: ["posts"] }
);

async function loadFullPost(slug: string): Promise<Post | null> {
  if (!slug) return null;
  if (!supabase) {
    throw new Error("Supabase is not configured");
  }
  const { data, error } = await supabase
    .from("posts")
    .select(POST_FULL_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    throw supabaseQueryError("post", error);
  }
  if (!data) return null;
  return toFullPost(data as Post);
}

const fetchFullPost = unstable_cache(loadFullPost, ["post", "full-v1"], {
  revalidate: POST_REVALIDATE_SECONDS,
  tags: ["posts"],
});

// A cached miss must not hide a row that was inserted after the miss was
// stored. Recheck Supabase before treating the slug as absent.
async function loadPostBySlug(slug: string): Promise<Post | undefined> {
  const cached = await fetchFullPost(slug);
  if (cached) return cached;
  const fresh = await loadFullPost(slug);
  return fresh ?? undefined;
}

// URLs use diacritic-stripped slugs, while some stored slugs keep the original
// characters. Resolve the stored slug from the posts table, not the listing cache.
async function findStoredPostSlug(target: string): Promise<string | undefined> {
  if (!supabase) {
    throw new Error("Supabase is not configured");
  }
  const { data, error } = await supabase.from("posts").select("slug");
  if (error || data == null) {
    throw supabaseQueryError("post slugs", error);
  }
  const match = (data as { slug: string }[]).find(
    (row) => normalizePostSlug(row.slug) === target
  );
  return match?.slug;
}

// Duplicate of the canonical Porto Ercole article. The row stays in the
// database and getPost() can still fetch it; the -1 URL redirects. Every
// listing goes through getPosts(), so this is the only filter they need.
// Retired slugs also stay in the database; getPosts() hides them, and a
// direct URL returns 410. Merged slugs stay in the database; getPosts()
// hides them, and a direct URL redirects to the surviving post.
const UNLISTED_POST_SLUGS = new Set([
  "porto-ercole-weekend-getaway-beaches-forts-from-rome-by-train-1",
]);

export async function getPosts(): Promise<PostListing[]> {
  const posts = devWithoutSupabase()
    ? seedPosts.map((post) => toPostListing(post))
    : await fetchPostListings();
  return posts.filter((post) => {
    const slug = normalizePostSlug(post.slug);
    return (
      !UNLISTED_POST_SLUGS.has(slug) &&
      !isRetiredPostSlug(slug) &&
      !isMergedPostSlug(slug)
    );
  });
}

export async function getPost(slug: string): Promise<Post | undefined> {
  if (!slug) return undefined;
  const target = normalizePostSlug(slug);
  if (!target) return undefined;
  if (devWithoutSupabase()) {
    const seed = seedPosts.find((post) => normalizePostSlug(post.slug) === target);
    return seed ? toFullPost(seed) : undefined;
  }

  const direct = await loadPostBySlug(target);
  if (direct) return direct;

  if (slug !== target) {
    const raw = await loadPostBySlug(slug);
    if (raw) return raw;
  }

  const stored = await findStoredPostSlug(target);
  if (!stored || stored === target || stored === slug) return undefined;
  return loadPostBySlug(stored);
}

export async function getPostsByCategory(category: string): Promise<PostListing[]> {
  const list = await getPosts();
  return list.filter((p) => p.categories.includes(category));
}
