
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

export default function NewsPreview() {
  const [items, setItems] = useState<NewsItem[]>([]);

  useEffect(() => {
    async function loadLatest() {
      const { data } = await supabase
        .from("site_news")
        .select("id,title,slug,excerpt,thumbnail_url,published_at,created_at")
        .eq("published", true)
        .order("published_at", { ascending: false })
        .limit(3);

      setItems((data || []) as NewsItem[]);
    }

    loadLatest();
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="section">
      <div className="section-label">07 / LATEST UPDATES</div>

      <div className="section-heading">
        <h2>
          What's happening
          <br />
          <span className="blue">at MOSCO Developer.</span>
        </h2>
        <p>Announcements, special offers and development updates.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-2xl border border-white/10 bg-[#101e31]"
          >
            {item.thumbnail_url ? (
              <img
                src={item.thumbnail_url}
                alt={item.title}
                className="h-48 w-full object-cover"
              />
            ) : (
              <div className="grid h-48 place-items-center bg-gradient-to-br from-blue-950 to-slate-900 text-5xl text-blue-400">
                M
              </div>
            )}

            <div className="p-5">
              <p className="text-xs text-blue-400">
                {new Date(
                  item.published_at || item.created_at
                ).toLocaleDateString()}
              </p>

              <h3 className="mt-3 text-lg font-bold">{item.title}</h3>

              <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-400">
                {item.excerpt || "Read the latest update from MOSCO Developer."}
              </p>

              <Link
                href={`/news/${item.slug}`}
                className="mt-5 inline-block text-sm font-semibold text-blue-300 hover:text-white"
              >
                Read update ↗
              </Link>
            </div>
          </article>
        ))}
      </div>

      <Link href="/news" className="text-link mt-8 inline-block">
        View all news and updates ↗
      </Link>
    </section>
  );
}
