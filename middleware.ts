import { NextRequest, NextResponse } from "next/server";
import { mergedPostRedirectTarget } from "@/lib/merged-posts";
import { isRetiredPostSlug } from "@/lib/retired-posts";
import { normalizePostSlug } from "@/lib/slug";

function retiredPostResponse() {
  return new NextResponse(
    "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Gone</title></head><body><h1>This article is no longer available</h1></body></html>",
    {
      status: 410,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=0, must-revalidate",
        "x-robots-tag": "noindex",
      },
    }
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/post/")) return NextResponse.next();

  const raw = pathname.slice("/post/".length).replace(/\/+$/, "");
  const canonical = normalizePostSlug(raw);
  if (isRetiredPostSlug(canonical) || isRetiredPostSlug(raw)) {
    return retiredPostResponse();
  }
  const mergedTarget =
    mergedPostRedirectTarget(canonical) || mergedPostRedirectTarget(raw);
  if (mergedTarget) {
    const url = request.nextUrl.clone();
    url.pathname = `/post/${mergedTarget}`;
    return NextResponse.redirect(url, 308);
  }
  if (!canonical || canonical === raw) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/post/${canonical}`;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: "/post/:path*",
};
