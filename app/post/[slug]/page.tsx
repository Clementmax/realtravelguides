import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import PostCard from "@/components/PostCard";
import { BodyImage, PostBody } from "@/lib/post-body";
import { getPost, getPosts, getCategoryLabelMap } from "@/lib/queries";
import { selectContinueExploring } from "@/lib/related-posts";
import { ManagedPostImage } from "@/lib/types";
import { normalizePostSlug } from "@/lib/slug";

const SITE_ORIGIN = "https://www.realtravelguides.com";
const META_DESCRIPTION_LIMIT = 155;

function metaDescription(text: string): string {
  if (text.length <= META_DESCRIPTION_LIMIT) return text;

  const head = text.slice(0, META_DESCRIPTION_LIMIT);
  const breakAt = head.search(/\s\S*$/u);
  if (breakAt <= 0) return `${head}…`;

  const trimmed = head.slice(0, breakAt).replace(/[\s\p{P}]+$/u, "");
  if (!trimmed) return `${head}…`;
  return `${trimmed}…`;
}

function resolveSocialImage(src: string | null | undefined): string | undefined {
  const value = src?.trim();
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  return value.startsWith("/") ? value : `/${value}`;
}

function absoluteArticleImage(src: string | null | undefined): string | undefined {
  if (typeof src !== "string") return undefined;
  const resolved = resolveSocialImage(src);
  if (!resolved) return undefined;
  if (/^https?:\/\//i.test(resolved)) return resolved;
  return `${SITE_ORIGIN}${resolved.startsWith("/") ? resolved : `/${resolved}`}`;
}

function publishedTime(value: string | null | undefined): string | undefined {
  const raw = value?.trim();
  if (!raw || Number.isNaN(new Date(raw).getTime())) return undefined;
  return raw;
}

function buildBlogPostingJsonLd(post: {
  slug?: string | null;
  title?: string | null;
  excerpt?: string | null;
  cover?: string | null;
  published_at?: string | null;
}) {
  const headline = typeof post.title === "string" ? post.title : undefined;
  const description = metaDescription(typeof post.excerpt === "string" ? post.excerpt : "");
  const image = absoluteArticleImage(post.cover);
  const datePublished =
    typeof post.published_at === "string" ? publishedTime(post.published_at) : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    ...(headline !== undefined ? { headline } : {}),
    ...(description ? { description } : {}),
    ...(image ? { image } : {}),
    ...(datePublished ? { datePublished } : {}),
    author: {
      "@type": "Organization",
      name: "Real Travel Guides",
      url: SITE_ORIGIN,
    },
    publisher: {
      "@type": "Organization",
      name: "Real Travel Guides",
      url: SITE_ORIGIN,
    },
    mainEntityOfPage: `${SITE_ORIGIN}/post/${normalizePostSlug(typeof post.slug === "string" ? post.slug : "")}`,
  };
}

function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

// The open article and the related-post list both refresh every 30 minutes.
// getPost still loads this article's body, images, and video.
export const revalidate = 1800;
export const dynamicParams = true;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: normalizePostSlug(p.slug) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const canonical = `/post/${normalizePostSlug(post.slug)}`;
  const image = resolveSocialImage(post.cover);
  const published = publishedTime(post.published_at);
  const description = metaDescription(post.excerpt);
  return {
    title: post.title,
    description,
    alternates: { canonical },
    openGraph: {
      title: post.title,
      description,
      url: canonical,
      type: "article",
      ...(published ? { publishedTime: published } : {}),
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

function normaliseImageRef(value: string) {
  try {
    return decodeURIComponent(value)
      .replace(/^https?:\/\/[^/]+/i, "")
      .replace(/[?#].*$/, "")
      .replace(/\\/g, "/")
      .trim()
      .toLowerCase();
  } catch {
    return value
      .replace(/^https?:\/\/[^/]+/i, "")
      .replace(/[?#].*$/, "")
      .replace(/\\/g, "/")
      .trim()
      .toLowerCase();
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function managedImagesForBody(
  body: string,
  images: ManagedPostImage[] | null | undefined,
  cover: string
) {
  if (!images?.length) return [];

  const bodyRefs = Array.from(
    body.matchAll(/<img\b[^>]*?\bsrc=["']([^"']+)["']/gi)
  ).map((m) => normaliseImageRef(m[1]));

  const coverRef = normaliseImageRef(cover);
  const seen = new Set<string>();

  return images.filter((image) => {
    const ref = normaliseImageRef(image.src);
    if (!ref || ref === coverRef || bodyRefs.includes(ref) || seen.has(ref)) return false;
    seen.add(ref);
    return true;
  });
}

function figureHtml(image: ManagedPostImage) {
  const caption = image.caption?.trim()
    ? `<figcaption class="mt-2 text-sm text-stone-light">${escapeHtml(image.caption.trim())}</figcaption>`
    : "";

  return `
    <figure class="rtg-managed-image my-8">
      <img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt || "")}" loading="lazy" decoding="async" class="h-auto w-full rounded-md" />
      ${caption}
    </figure>
  `;
}

function evenFractions(count: number) {
  if (count <= 0) return [];
  return Array.from({ length: count }, (_, i) => (i + 1) / (count + 1));
}

function injectManagedImages(
  body: string,
  images: ManagedPostImage[] | null | undefined,
  cover: string
) {
  const managed = managedImagesForBody(body, images, cover);
  if (!managed.length || !/<[a-z][\s\S]*>/i.test(body)) return body;

  const positions: number[] = [];
  const paragraphEnd = /<\/p>/gi;
  let match: RegExpExecArray | null;
  while ((match = paragraphEnd.exec(body)) !== null) positions.push(match.index + match[0].length);
  if (!positions.length) return body;

  const targets = evenFractions(managed.length);
  const insertions = managed.map((image, index) => ({
    position: positions[Math.min(positions.length - 1, Math.max(0, Math.round((positions.length - 1) * targets[index])))],
    figure: figureHtml(image),
  }));

  let result = body;
  for (const insertion of [...insertions].sort((a, b) => b.position - a.position)) {
    result = result.slice(0, insertion.position) + insertion.figure + result.slice(insertion.position);
  }
  return result;
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const [categoryLabels, allPosts] = await Promise.all([getCategoryLabelMap(), getPosts()]);
  const related = selectContinueExploring(post, allPosts);
  const relatedCards = related.slice(0, 3);
  const relatedLinks = related.slice(3);
  const renderedBody = injectManagedImages(post.body, post.images, post.cover);
  const managedForPlainText = managedImagesForBody(post.body, post.images, post.cover);

  const jsonLd = serializeJsonLd(buildBlogPostingJsonLd(post));

  return (
    <>
    <article className="mx-auto max-w-2xl px-6 py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="flex flex-wrap gap-3">
        {post.categories.map((c) => (
          <Link key={c} href={`/journeysbyrail/categories/${c}`} className="route-line text-xs font-medium uppercase tracking-wide text-clay-dark hover:underline">
            {categoryLabels[c] ?? c}
          </Link>
        ))}
      </div>

      <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-pine md:text-4xl">{post.title}</h1>
      <p className="mt-3 text-sm text-stone-light">
        By <Link href="/about" className="hover:underline">Real Travel Guides</Link>
        {" · "}
        {post.read_minutes} min read
      </p>

      <div className="relative mt-8 aspect-[16/10] w-full overflow-hidden rounded-md border border-border-line">
        <Image
          src={post.cover}
          alt={post.title}
          fill
          preload
          sizes="(max-width: 42rem) calc(100vw - 3rem), 39rem"
          className="object-cover"
        />
      </div>

      <div className="post-content mt-10">
        {/<[a-z][\s\S]*>/i.test(post.body) ? (
          <PostBody html={renderedBody} />
        ) : (
          post.body.split("\n\n").map((para, i, paras) => {
            const fractions = evenFractions(managedForPlainText.length);
            const targets = fractions.map((f) =>
              Math.min(paras.length, Math.max(1, Math.round(paras.length * f)))
            );
            const imageIndex = targets.indexOf(i + 1);
            const image = imageIndex >= 0 ? managedForPlainText[imageIndex] : undefined;

            return (
              <div key={i}>
                <p>{para}</p>
                {image ? (
                  <figure className="my-8">
                    <BodyImage
                      src={image.src}
                      alt={image.alt || ""}
                      className="h-auto w-full rounded-md"
                    />
                    {image.caption ? <figcaption className="mt-2 text-sm text-stone-light">{image.caption}</figcaption> : null}
                  </figure>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </article>
    {related.length > 0 ? (
      <section className="mx-auto max-w-5xl px-6 pb-20" aria-labelledby="continue-exploring">
        <div className="border-t border-border-line pt-12">
          <h2
            id="continue-exploring"
            className="font-display text-xl font-semibold uppercase tracking-[0.14em] text-pine"
          >
            Continue exploring
          </h2>
          <p className="mt-2 text-sm text-stone">More journeys and places worth discovering</p>
          {relatedCards.length > 0 ? (
            <div className="mt-10 grid gap-10 sm:grid-cols-2 md:grid-cols-3">
              {relatedCards.map((item) => (
                <PostCard
                  key={item.slug}
                  post={item}
                  categoryLabel={categoryLabels[item.categories[0]]}
                />
              ))}
            </div>
          ) : null}
          {relatedLinks.length > 0 ? (
            <ul className="mt-10 space-y-3">
              {relatedLinks.map((item) => (
                <li key={item.slug}>
                  <a
                    href={`/post/${normalizePostSlug(item.slug)}`}
                    className="text-sm text-moss hover:underline"
                  >
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>
    ) : null}
    </>
  );
}
