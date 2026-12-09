
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase-browser";

type NewsItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  thumbnail_url: string | null;
  published_at: string | null;
  created_at: string;
};

export default function NewsList() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadNews() {
      const { data, error } = await supabase
        .from("site_news")
        .select("id,title,slug,excerpt,thumbnail_url,published_at,created_at")
        .eq("published", true)
        .order("published_at", { ascending: false });

      if (!error) setItems((data || []) as NewsItem[]);
      setLoading(false);
    }

    loadNews();
  }, []);

  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-16 text-white md:px-10">
      <div className="mx-auto max-w-7xl">
        <Link href="/" className="text-sm text-blue-300 hover:text-white">
          ← Back to home
        </Link>

        <header className="mb-12 mt-10 max-w-3xl">
          <p className="font-mono text-xs tracking-[.25em] text-blue-400">
            MOSCO DEVELOPER / NEWSROOM
          </p>
          <h1 className="mt-4 text-4xl font-bold md:text-6xl">
            Latest news & <span className="text-blue-400">updates.</span>
          </h1>
          <p className="mt-5 leading-8 text-slate-400">
            Announcements, seasonal offers, service updates and the latest
            developments from MOSCO Developer.
          </p>
        </header>

        {loading && (
          <p className="py-12 text-slate-400">Loading latest updates...</p>
        )}

        {!loading && items.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-[#101e31] p-8 text-slate-400">
            There are no published updates yet. Please check back soon.
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#101e31]"
            >
              {item.thumbnail_url ? (
                <img
                  src={item.thumbnail_url}
                  alt={item.title}
                  className="h-56 w-full object-cover"
                />
              ) : (
                <div className="grid h-56 place-items-center bg-gradient-to-br from-blue-950 to-slate-900 text-5xl text-blue-400">
                  M
                </div>
              )}

              <div className="p-6">
                <p className="text-xs text-blue-400">
                  {new Date(
                    item.published_at || item.created_at
                  ).toLocaleDateString()}
                </p>
                <h2 className="mt-3 text-xl font-bold">{item.title}</h2>
                <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-400">
                  {item.excerpt || "Read the latest update from MOSCO Developer."}
                </p>
                <Link
                  href={`/news/${item.slug}`}
                  className="mt-6 inline-block font-semibold text-blue-300 hover:text-white"
                >
                  Read full update ↗
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
