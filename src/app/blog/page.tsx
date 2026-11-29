import { createPageMetadata } from "@/lib/page-metadata";
import type { Metadata } from "next";
import { BlogCard } from "@/components/blog/blog-card";
import Link from "next/link";
import { fetchPublishedBlogPosts, PUBLISHED_BLOG_PAGE_SIZE } from "@/lib/api/blog";
import { BlogCategoryFilter } from "@/components/blog/blog-category-filter";
import { cookies } from "next/headers";
import { BookOpen } from "lucide-react";
import { landingHeading, landingInter } from "@/components/home/landing-fonts";
import { HomeNavbar } from "@/components/home/home-navbar";
import { HomeFooter } from "@/components/home/home-footer";
import { AUTH_EXPIRED_AT_COOKIE, AUTH_TOKEN_COOKIE, isSessionValid } from "@/lib/auth";

export const metadata: Metadata = createPageMetadata({
  title: "Tips dan Panduan Keuangan Pribadi | Myartoku Blog",
  description: "Temukan tips keuangan pribadi dan panduan mengatur uang untuk membangun kebiasaan finansial yang lebih baik bersama MyArtoku.",
  path: "/blog",
});

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; skip?: string | string[] }>;
}) {
  const { q, skip: rawSkip } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const parsedSkip = Number(Array.isArray(rawSkip) ? rawSkip[0] : rawSkip);
  const skip = Number.isSafeInteger(parsedSkip) && parsedSkip >= 0 ? parsedSkip : 0;
  let result: Awaited<ReturnType<typeof fetchPublishedBlogPosts>> | null = null;
  try {
    result = await fetchPublishedBlogPosts(skip);
  } catch (error) {
    console.error("Gagal memuat artikel publik", error);
  }
  const posts = (result?.data ?? []).filter((post) =>
    `${post.title} ${post.excerpt ?? ""}`.toLocaleLowerCase("id-ID").includes(query.toLocaleLowerCase("id-ID")),
  );
  function pageHref(offset: number) {
    const params = new URLSearchParams({ skip: String(offset) });
    if (query) params.set("q", query);
    return `/blog?${params}`;
  }
  const cookieStore = await cookies();
  const isLoggedIn = isSessionValid(
    cookieStore.get(AUTH_TOKEN_COOKIE)?.value,
    cookieStore.get(AUTH_EXPIRED_AT_COOKIE)?.value,
  );

  return (
    <div className={`${landingInter.className} ${landingHeading.variable} flex min-h-screen flex-col bg-[#fbf7ef]`}>
      <HomeNavbar isLoggedIn={isLoggedIn} />
      <main id="main-content" tabIndex={-1} className="flex-1">
        <section aria-labelledby="blog-hero-title" className="relative overflow-hidden px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-[4.5rem]">
          <div aria-hidden="true" className="pointer-events-none absolute -top-28 -right-32 size-64 rounded-full bg-[#ddf5e6] lg:-top-16 lg:size-80" />
          <div className="relative mx-auto flex w-full max-w-[70rem] flex-col items-center text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8f169] px-3 py-1 text-sm font-bold text-[#0d4f30]">
              <BookOpen aria-hidden="true" className="size-4" />
              Blog Artoku
            </span>
            <h1 id="blog-hero-title" className="mt-4 max-w-2xl font-(family-name:--font-landing-heading) text-4xl leading-[1.08] font-extrabold tracking-tight text-[#0d4f30] sm:text-5xl">
              Tips dan Panduan Keuangan Pribadi
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#334b4a] sm:text-lg">
              Temukan tips keuangan pribadi dan panduan mengatur uang untuk membangun kebiasaan finansial yang lebih baik bersama MyArtoku.
            </p>
            <form action="/blog" method="get" role="search" className="mt-8 flex w-full max-w-xl items-stretch gap-2">
              <label htmlFor="blog-search" className="sr-only">Cari tips dan panduan keuangan</label>
              <input
                id="blog-search"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="Cari tips dan panduan keuangan..."
                className="min-h-12 min-w-0 flex-1 rounded-full border border-[#0d4f30]/20 bg-white px-4 py-3 text-base text-[#102b2d] placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14864A]"
              />
              <button type="submit" className="min-h-12 shrink-0 rounded-full bg-[#14864A] px-5 py-3 text-sm font-bold text-white sm:px-7 transition-colors hover:bg-[#10733e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14864A]">
                Cari
              </button>
            </form>
          </div>
        </section>
        <section aria-label="Konten blog" className="border-t border-[#0d4f30]/10 px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
          <div className="mx-auto grid w-full max-w-[70rem] grid-cols-1 items-start gap-6 md:grid-cols-[11rem_minmax(0,1fr)] lg:grid-cols-[12rem_minmax(0,1fr)]">
            <aside aria-label="Filter artikel" className="min-w-0 rounded-2xl border border-[#0d4f30]/10 bg-[#ddf5e6] p-4 md:sticky md:top-20">
              <BlogCategoryFilter
                key={query}
                categories={[]}
                selectedSlugs={[]}
                query={query}
              />
            </aside>
            <section aria-labelledby="blog-articles-title" className="min-w-0">
              <h2 id="blog-articles-title" className="font-(family-name:--font-landing-heading) text-2xl font-extrabold text-[#0d4f30]">Artikel Blog</h2>
              {!result ? (
                <div role="alert" className="mt-4 text-sm leading-6 text-[#334b4a]">
                  <p>Artikel belum dapat dimuat. Silakan coba lagi.</p>
                  <Link href={pageHref(skip)} className="text-[#14864A] underline">Coba lagi</Link>
                </div>
              ) : posts.length > 0 ? (
                <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {posts.map((post) => (
                    <BlogCard key={post.id} post={post} />
                  ))}
                </div>
              ) : (
                <p role="status" className="mt-4 text-sm leading-6 text-[#334b4a]">
                  {query
                    ? `Belum ada artikel tersedia untuk pencarian “${query}”.`
                    : "Belum ada artikel tersedia."}
                </p>
              )}
              {result && (skip > 0 || result.paging.hasMore) && (
                <nav aria-label="Navigasi halaman blog" className="mt-8 flex justify-between gap-4 text-sm font-medium text-[#14864A]">
                  {skip > 0 ? <Link href={pageHref(Math.max(0, skip - PUBLISHED_BLOG_PAGE_SIZE))}>Sebelumnya</Link> : <span />}
                  {result.paging.hasMore && <Link href={pageHref(skip + result.paging.limit)}>Selanjutnya</Link>}
                </nav>
              )}
              {query && result && <p className="mt-4 text-xs text-slate-500">Pencarian berlaku untuk artikel pada halaman ini.</p>}
            </section>
          </div>
        </section>
      </main>
      <HomeFooter />
    </div>
  );
}
