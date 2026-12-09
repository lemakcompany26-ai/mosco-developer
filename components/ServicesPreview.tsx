
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase-browser";

type Service = {
  id: string;
  title: string;
  category: string;
  description: string;
  price_type: "fixed" | "starting_at" | "quote";
  price_usd: number | null;
  price_label: string | null;
};

function priceLabel(service: Service) {
  if (service.price_type === "quote") {
    return service.price_label || "Custom quote";
  }

  const price = `$${Number(service.price_usd).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  return service.price_type === "starting_at" ? `From ${price}` : price;
}

export default function ServicesPreview() {
  const [items, setItems] = useState<Service[]>([]);

  useEffect(() => {
    async function loadServices() {
      const { data } = await supabase
        .from("developer_services")
        .select("id,title,category,description,price_type,price_usd,price_label")
        .eq("active", true)
        .order("sort_order", { ascending: true })
        .limit(3);

      setItems((data || []) as Service[]);
    }

    loadServices();
  }, []);

  return (
    <section className="section services">
      <div className="section-label">02 / WHAT I DO</div>

      <div className="section-heading">
        <h2>
          Services built around
          <br />
          <span className="blue">your next big idea.</span>
        </h2>
        <p>Professional development services with transparent USD pricing.</p>
      </div>

      <div className="service-grid">
        {items.map((service, index) => (
          <article className="service-card" key={service.id}>
            <span className="service-number">
              {String(index + 1).padStart(2, "0")}
            </span>

            <p className="mb-2 text-xs text-blue-400">
              {service.category}
            </p>

            <h3>{service.title}</h3>
            <p>{service.description}</p>

            <strong className="mt-4 block text-lg text-blue-300">
              {priceLabel(service)} USD
            </strong>

            <span className="service-arrow">↗</span>
          </article>
        ))}
      </div>

      <Link href="/services" className="text-link">
        Explore all services and prices ↗
      </Link>
    </section>
  );
}
