
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Services | MOSCO Developer",
  description: "Web development, e-commerce, APIs and digital services."
};

const services = [
  {
    number: "01",
    title: "Website Development",
    description:
      "Professional, responsive websites for businesses, brands, portfolios and organisations.",
    features: ["Business websites", "Landing pages", "Portfolio websites"]
  },
  {
    number: "02",
    title: "Full-Stack Applications",
    description:
      "Web applications with frontend interfaces, backend logic, databases and authentication.",
    features: ["User accounts", "Admin dashboards", "Database integration"]
  },
  {
    number: "03",
    title: "E-commerce Development",
    description:
      "Online stores with product catalogues, shopping carts, checkout and order management.",
    features: ["Product management", "Shopping cart", "Payment integration"]
  },
  {
    number: "04",
    title: "API & Payment Integration",
    description:
      "Connect your platform to payment providers and external services using their APIs.",
    features: ["Paystack", "Flutterwave", "Third-party APIs"]
  },
  {
    number: "05",
    title: "Database & Authentication",
    description:
      "Build the systems that store, organise and protect your application data.",
    features: ["Supabase", "PostgreSQL", "User authentication"]
  },
  {
    number: "06",
    title: "Maintenance & Support",
    description:
      "Improve existing websites, fix issues and help keep your digital product running.",
    features: ["Bug fixes", "Performance improvements", "Updates"]
  }
];

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <section className="mx-auto max-w-6xl px-6 py-24">
        <p className="font-mono text-sm uppercase tracking-[.3em] text-blue-400">
          What I can build
        </p>
        <h1 className="mt-5 max-w-4xl text-5xl font-bold md:text-7xl">
          Development services for{" "}
          <span className="text-blue-500">ambitious ideas.</span>
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-400">
          From a professional online presence to a complete web application,
          let's build the right solution for your business.
        </p>

        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article
              key={service.number}
              className="rounded-3xl border border-white/10 bg-[#101e31] p-7 transition hover:-translate-y-1 hover:border-blue-500/50"
            >
              <span className="font-mono text-blue-400">
                {service.number}
              </span>
              <h2 className="mt-6 text-2xl font-bold">{service.title}</h2>
              <p className="mt-4 leading-7 text-slate-400">
                {service.description}
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-300">
                {service.features.map((feature) => (
                  <li key={feature}>✦ {feature}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-16 rounded-3xl border border-blue-500/30 bg-blue-500/10 p-8 md:p-12">
          <h2 className="text-3xl font-bold">Have a project in mind?</h2>
          <p className="mt-4 text-slate-300">
            Tell me what you want to build and let's discuss the next step.
          </p>
          <Link
            href="/contact"
            className="mt-7 inline-flex rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white hover:bg-blue-500"
          >
            Discuss your project ↗
          </Link>
        </div>
      </section>
    </main>
  );
}
