import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Clock3 } from "lucide-react";
import type { PublishedBlogPost } from "@/lib/api/blog";
import fallbackImage from "@/components/images/blog/image-blog.png";

interface BlogCardProps {
  post: PublishedBlogPost;
  category?: string;
  author?: string;
}

const EXCERPT_MAX_LENGTH = 120;

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

export function BlogCard({ post, category, author }: BlogCardProps) {
  const excerpt = post.excerpt?.trim() ?? "";
  const excerptCharacters = Array.from(excerpt);
  const preview = excerptCharacters.length > EXCERPT_MAX_LENGTH
    ? `${excerptCharacters.slice(0, EXCERPT_MAX_LENGTH - 3).join("").trimEnd()}...`
    : excerpt;
  const readingTime = Number.isFinite(post.readingTimeMinutes) && post.readingTimeMinutes > 0
    ? Math.ceil(post.readingTimeMinutes)
    : null;

  return (
    <article className="group h-full w-full min-w-0 rounded-3xl border border-[#0d4f30]/15 bg-white transition-colors hover:border-[#14864A]/45">
      <Link href={`/blog/${post.slug}`} aria-label={`Baca ${post.title}`} className="flex h-full flex-col rounded-3xl p-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14864A]">
        <div className="relative aspect-[380/228] w-full overflow-hidden rounded-2xl bg-[#ddf5e6]">
          <Image
            src={post.heroImage || fallbackImage}
            unoptimized={!!post.heroImage}
            alt={`Ilustrasi artikel ${post.title}`}
            fill
            sizes="(max-width: 639px) 100vw, (max-width: 767px) 50vw, (max-width: 1023px) 75vw, (max-width: 1279px) 40vw, 27vw"
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105 motion-reduce:transition-none"
          />
        </div>
        <div className="flex flex-1 flex-col px-2 pt-4 pb-2 sm:px-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="max-w-full rounded-full bg-[#c8f169] px-3 py-1 text-xs font-bold break-words text-[#0d4f30]">
              {category || "Keuangan Pribadi"}
            </span>
            {readingTime && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ddf5e6] px-2.5 py-1 text-xs font-medium text-[#0d4f30]">
                <Clock3 aria-hidden="true" className="size-3.5" />
                {readingTime} menit baca
              </span>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-5 empty:hidden text-[#334b4a] sm:text-sm">
            {post.publishedAt && (
              <>
                <time dateTime={post.publishedAt} className="inline-flex items-center gap-1.5">
                  <CalendarDays aria-hidden="true" className="size-3.5 text-[#14864A]" />
                  {dateFormatter.format(new Date(post.publishedAt))}
                </time>
                {author && <span aria-hidden="true">·</span>}
              </>
            )}
            {author && <span>Oleh <span className="font-medium text-slate-700">{author}</span></span>}
          </div>
          <h3 className="mt-2 line-clamp-3 text-xl leading-snug font-(family-name:--font-landing-heading) font-extrabold break-words text-[#0d4f30] transition-colors group-hover:text-[#14864A] group-focus-visible:text-[#14864A]">
            {post.title}
          </h3>
          {preview && (
            <p className="mt-2 line-clamp-3 text-sm leading-6 break-words text-[#334b4a]">
              {preview}
            </p>
          )}
          <div className="mt-auto pt-4">
            <span className="inline-flex min-h-10 items-center rounded-full bg-[#fbf7ef] px-4 text-sm font-bold text-[#0d4f30] transition-colors group-hover:bg-[#ddf5e6] group-focus-visible:bg-[#ddf5e6]">
              Baca artikel
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
