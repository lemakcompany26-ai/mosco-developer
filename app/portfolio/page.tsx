
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Portfolio | MOSCO Developer",
  description: "Explore projects and digital products built by MOSCO Developer."
};

const projects = [
  {
    name: "Spin & Win Cash",
    category: "Rewards Platform",
    status: "In development",
    description:
      "A rewards platform project with a spinning game, user-facing features, payment submissions and an administration system.",
    stack: ["Next.js", "Node.js", "PostgreSQL"]
  },
  {
    name: "LEMAK Connect",
    category: "Digital Services Platform",
    status: "In development",
    description:
      "A digital services and fintech platform concept designed to bring multiple online services into one experience.",
    stack: ["React", "Node.js", "PostgreSQL"]
  },
  {
    name: "Asolad Fabrics",
    category: "E-commerce",
    status: "Project in progress",
    description:
      "A single-seller online shopping experience for a fabrics business, with product discovery and online checkout.",
    stack: ["Next.js", "E-commerce", "Korapay"]
  }
];

export default function PortfolioPage() {
  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <section className="mx-auto max-w-6xl px-6 py-24">
        <p className="font-mono text-sm uppercase tracking-[.3em] text-blue-400">
          Selected work
        </p>
        <h1 className="mt-5 text-5xl font-bold md:text-7xl">
          Projects built with{" "}
          <span className="text-blue-500">purpose.</span>
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-400">
          A growing collection of applications and digital products.
          Project demonstrations and verified case studies will be added
          as they become available.
        </p>

        <div className="mt-16 grid gap-7 md:grid-cols-2">
          {projects.map((project, index) => (
            <article
              key={project.name}
              className="overflow-hidden rounded-3xl border border-white/10 bg-[#101e31]"
            >
              <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-blue-950 via-[#102b50] to-[#07111f]">
                <span className="text-6xl font-black text-white/10">
                  0{index + 1}
                </span>
              </div>

              <div className="p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-blue-400">
                    {project.category}
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
                    {project.status}
                  </span>
                </div>

                <h2 className="mt-5 text-2xl font-bold">{project.name}</h2>
                <p className="mt-4 leading-7 text-slate-400">
                  {project.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14 text-center">
          <Link
            href="/contact"
            className="inline-flex rounded-xl bg-blue-600 px-7 py-4 font-semibold hover:bg-blue-500"
          >
            Start a project with me ↗
          </Link>
        </div>
      </section>
    </main>
  );
}
