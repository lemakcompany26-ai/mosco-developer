
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase-browser";

type Service = {
  id: string;
  title: string;
  category: "Developer Services" | "Development Work";
  description: string;
  features: string[];
  price_type: "fixed" | "starting_at" | "quote";
  price_usd: number | null;
  price_label: string | null;
  delivery_time: string | null;
  sort_order: number;
};

function formatPrice(service: Service) {
  if (service.price_type === "quote") {
    return service.price_label || "Request a quote";
  }

  const amount = `$${Number(service.price_usd).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  return service.price_type === "starting_at"
    ? `From ${amount}`
    : amount;
}

export default function ServicesContent() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadServices() {
      const { data, error } = await supabase
        .from("developer_services")
        .select("*")
        .eq("active", true)
        .order("sort_order", { ascending: true });

      if (error) {
        setError("Services could not be loaded right now.");
      } else {
        setServices((data || []) as Service[]);
      }

      setLoading(false);
    }

    loadServices();
  }, []);

  const groups = [
    {
      name: "Developer Services",
      description:
        "Technical guidance, support and expertise to improve your existing digital products.",
    },
    {
      name: "Development Work",
      description:
        "Complete digital products and development solutions built around your business needs.",
    },
  ];

  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-16 text-white md:px-10">
      <div className="mx-auto max-w-7xl">
        <Link href="/" className="text-sm text-blue-300 hover:text-white">
          ← Back to home
        </Link>

        <header className="mx-auto mb-16 mt-10 max-w-3xl text-center">
          <p className="font-mono text-xs tracking-[.25em] text-blue-400">
            MOSCO DEVELOPER / WHAT I OFFER
          </p>

          <h1 className="mt-5 text-4xl font-bold leading-tight md:text-6xl">
            Development services
            <span className="block text-blue-400">& pricing.</span>
          </h1>

          <p className="mt-6 text-base leading-8 text-slate-400 md:text-lg">
            From technical support to complete web applications, explore
            the services available and their current prices in US dollars.
            Every project can be discussed before work begins.
          </p>
        </header>

        {loading && (
          <p className="py-12 text-center text-slate-400">
            Loading services and current prices...
          </p>
        )}

        {error && (
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-center text-red-300">
            {error}
          </p>
        )}

        {!loading && !error && services.length === 0 && (
          <p className="py-12 text-center text-slate-400">
            Services are being updated. Please check again soon.
          </p>
        )}

        {!loading &&
          !error &&
          groups.map((group) => {
            const items = services.filter(
              (service) => service.category === group.name
            );

            if (items.length === 0) return null;

            return (
              <section key={group.name} className="mb-20">
                <div className="mb-8 max-w-2xl">
                  <p className="font-mono text-xs tracking-[.2em] text-blue-400">
                    MOSCO / SERVICES
                  </p>
                  <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                    {group.name}
                  </h2>
                  <p className="mt-3 leading-7 text-slate-400">
                    {group.description}
                  </p>
                </div>

                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {items.map((service, index) => (
                    <article
                      key={service.id}
                      className="flex flex-col rounded-2xl border border-white/10 bg-[#101e31] p-6 transition hover:-translate-y-1 hover:border-blue-500/50"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-blue-400">
                          SERVICE {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-400">
                          USD
                        </span>
                      </div>

                      <h3 className="mt-6 text-xl font-bold">
                        {service.title}
                      </h3>

                      <p className="mt-3 flex-1 text-sm leading-7 text-slate-400">
                        {service.description}
                      </p>

                      {service.features?.length > 0 && (
                        <ul className="mt-5 space-y-2 border-t border-white/10 pt-5">
                          {service.features.map((feature) => (
                            <li
                              key={feature}
                              className="flex gap-2 text-sm text-slate-300"
                            >
                              <span className="text-blue-400">✓</span>
                              {feature}
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-6 border-t border-white/10 pt-5">
                        <p className="text-xs uppercase tracking-wider text-slate-500">
                          Service price
                        </p>
                        <p className="mt-2 text-2xl font-bold text-blue-300">
                          {formatPrice(service)}
                        </p>
                        {service.delivery_time && (
                          <p className="mt-2 text-xs text-slate-500">
                            Estimated delivery: {service.delivery_time}
                          </p>
                        )}
                      </div>

                      <Link
                        href={`/contact?service=${encodeURIComponent(service.title)}`}
                        className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                      >
                        Discuss this service ↗
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}

        <section className="rounded-3xl border border-blue-500/20 bg-[#101e31] p-8 text-center md:p-12">
          <p className="font-mono text-xs tracking-[.2em] text-blue-400">
            HAVE A DIFFERENT IDEA?
          </p>
          <h2 className="mt-4 text-3xl font-bold">
            Let's discuss your project.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-400">
            If your requirements do not fit one of the listed services,
            send the details and receive a project-specific quotation.
          </p>
          <Link
            href="/contact"
            className="mt-7 inline-flex rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white hover:bg-blue-500"
          >
            Start a project ↗
          </Link>
        </section>
      </div>
    </main>
  );
}
