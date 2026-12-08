"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase-browser";

type Project = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  image_url: string | null;
  project_url: string | null;
  github_url: string | null;
  status: string;
};

export default function PortfolioPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProjects() {
      const { data, error } = await supabase
        .from("portfolio_projects")
        .select(
          "id,title,description,category,image_url,project_url,github_url,status"
        )
        .eq("published", true)
        .order("created_at", { ascending: false });

      if (error) {
        setError("Portfolio projects could not be loaded right now.");
      } else {
        setProjects((data || []) as Project[]);
      }

      setLoading(false);
    }

    loadProjects();
  }, []);

  return (
    <main className="min-h-screen bg-[#07111f] px-6 py-20 text-white">
      <section className="mx-auto max-w-6xl">
        <p className="font-mono text-sm uppercase tracking-[.3em] text-blue-400">
          MOSCO DEVELOPER / SELECTED WORK
        </p>

        <h1 className="mt-4 text-4xl font-bold md:text-6xl">
          Projects built with purpose.
        </h1>

        <p className="mt-5 max-w-2xl leading-8 text-slate-400">
          Explore selected websites, applications and digital solutions
          from MOSCO Developer.
        </p>

        {loading && (
          <p className="mt-12 text-slate-400">Loading portfolio...</p>
        )}

        {error && (
          <p className="mt-12 rounded-xl bg-red-500/10 p-5 text-red-300">
            {error}
          </p>
        )}

        {!loading && !error && projects.length === 0 && (
          <div className="mt-12 rounded-2xl border border-white/10 bg-[#101e31] p-8">
            <h2 className="text-xl font-semibold">New projects coming soon</h2>
            <p className="mt-3 text-slate-400">
              Our latest work will appear here as projects are completed
              and published.
            </p>
          </div>
        )}

        <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#101e31]"
            >
              {project.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={project.image_url}
                  alt={project.title}
                  className="h-56 w-full object-cover"
                />
              ) : (
                <div className="grid h-56 place-items-center bg-[#142b49] text-5xl font-bold text-blue-400">
                  M
                </div>
              )}

              <div className="p-6">
                <p className="text-xs uppercase tracking-widest text-blue-400">
                  {project.category || "Software development"}
                </p>

                <h2 className="mt-3 text-xl font-bold">{project.title}</h2>

                <p className="mt-3 whitespace-pre-line leading-7 text-slate-400">
                  {project.description || "A MOSCO Developer project."}
                </p>

                <p className="mt-4 text-xs text-slate-500">
                  {project.status.replaceAll("_", " ")}
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  {project.project_url && (
                    <a
                      href={project.project_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                    >
                      View project ↗
                    </a>
                  )}

                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-white/15 px-4 py-2 text-sm text-slate-200 hover:border-blue-400"
                    >
                      GitHub ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
          }
