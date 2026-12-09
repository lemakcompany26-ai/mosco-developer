
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase-browser";

type NewsItem = {
  title: string;
  excerpt: string | null;
  content: string;
  thumbnail_url: string | null;
  published_at: string | null;
  created_at: string;
};

export default function NewsDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [item, setItem] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPost() {
      const { data } = await supabase
        .from("site_news")
        .select("title,excerpt,content,thumbnail_url,published_at,created_at")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();

      setItem((data as NewsItem | null) || null);
      setLoading(false);
    }

    if (slug) loadPost();
  }, [slug]);

  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-16 text-white md:px-10">
      <article className="mx-auto max-w-3xl">
        <Link href="/news" className="text-sm text-blue-300 hover:text-white">
          ← All news and updates
        </Link>

        {loading && (
          <p className="mt-12 text-slate-400">Loading announcement...</p>
        )}

        {!loading && !item && (
          <div className="mt-12 rounded-2xl border border-white/10 bg-[#101e31] p-8">
            <h1 className="text-2xl font-bold">Update not found</h1>
            <p className="mt-3 text-slate-400">
              This post may have been removed or is not currently published.
            </p>
          </div>
        )}

        {item && (
          <>
            <p className="mt-10 font-mono text-xs tracking-[.2em] text-blue-400">
              MOSCO DEVELOPER / LATEST UPDATE
            </p>

            <h1 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">
              {item.title}
            </h1>

            <p className="mt-4 text-sm text-slate-500">
              {new Date(
                item.published_at || item.created_at
              ).toLocaleDateString()}
            </p>

            {item.thumbnail_url && (
              <img
                src={item.thumbnail_url}
                alt={item.title}
                className="mt-8 max-h-[480px] w-full rounded-2xl object-cover"
              />
            )}

            {item.excerpt && (
              <p className="mt-8 text-lg leading-8 text-slate-300">
                {item.excerpt}
              </p>
            )}

            <div className="mt-8 whitespace-pre-wrap text-base leading-8 text-slate-300">
              {item.content}
            </div>

            <div className="mt-12 border-t border-white/10 pt-8">
              <Link href="/contact" className="text-blue-300 hover:text-white">
                Interested in working together? Contact MOSCO Developer ↗
              </Link>
            </div>
          </>
        )}
      </article>
    </main>
  );
}
