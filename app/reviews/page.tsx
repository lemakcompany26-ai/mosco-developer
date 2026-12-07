
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Client Reviews | MOSCO Developer",
  description: "Client feedback and testimonials for MOSCO Developer."
};

export default function ReviewsPage() {
  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <section className="mx-auto max-w-5xl px-6 py-24">
        <p className="font-mono text-sm uppercase tracking-[.3em] text-blue-400">
          Client feedback
        </p>

        <h1 className="mt-5 text-5xl font-bold md:text-7xl">
          Trust is built through{" "}
          <span className="text-blue-500">real results.</span>
        </h1>

        <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-400">
          Every project is an opportunity to create value and build a
          lasting professional relationship. This page will feature
          genuine client reviews and video testimonials.
        </p>

        <div className="mt-16 rounded-3xl border border-white/10 bg-[#101e31] p-10 text-center md:p-16">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-3xl text-blue-400">
            ★
          </div>

          <h2 className="mt-7 text-2xl font-bold">
            Client testimonials are coming
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-8 text-slate-400">
            Verified written reviews and video testimonials will appear
            here as clients share their experiences. We believe feedback
            should be genuine, transparent and verifiable.
          </p>

          <Link
            href="/contact"
            className="mt-8 inline-flex rounded-xl border border-blue-500 px-7 py-4 font-semibold hover:bg-blue-600"
          >
            Work with MOSCO ↗
          </Link>
        </div>
      </section>
    </main>
  );
}
