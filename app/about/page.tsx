
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About | MOSCO Developer",
  description: "Learn about MOSCO Developer, development skills and approach."
};

const skills = [
  "React", "Next.js", "JavaScript", "TypeScript",
  "Node.js", "Supabase", "PostgreSQL", "HTML & CSS",
  "REST APIs", "Paystack", "Flutterwave", "Git & GitHub"
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <section className="mx-auto max-w-6xl px-6 py-24">
        <p className="mb-4 font-mono text-sm uppercase tracking-[.3em] text-blue-400">
          Get to know me
        </p>
        <h1 className="max-w-4xl text-5xl font-bold leading-tight md:text-7xl">
          I turn ideas into{" "}
          <span className="text-blue-500">digital solutions.</span>
        </h1>
        <p className="mt-8 max-w-3xl text-lg leading-9 text-slate-400">
          I'm MOSCO, a developer focused on building modern websites,
          web applications and digital products that solve real business
          problems.
        </p>

        <div className="mt-16 grid gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-[#101e31] p-8">
            <h2 className="text-2xl font-bold">My approach</h2>
            <p className="mt-5 leading-8 text-slate-400">
              Every project starts with understanding the problem.
              I focus on clean interfaces, useful features, reliable
              functionality and a smooth experience across devices.
            </p>
            <p className="mt-4 leading-8 text-slate-400">
              From planning and development to deployment, my goal is
              to build products that are practical, maintainable and
              ready to grow.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#101e31] p-8">
            <h2 className="text-2xl font-bold">What I focus on</h2>
            <ul className="mt-5 space-y-4 text-slate-400">
              <li>✦ Responsive website development</li>
              <li>✦ Full-stack web applications</li>
              <li>✦ Authentication and database systems</li>
              <li>✦ Payment and third-party API integrations</li>
              <li>✦ E-commerce and business platforms</li>
            </ul>
          </div>
        </div>

        <div className="mt-16">
          <h2 className="text-3xl font-bold">Technologies I work with</h2>
          <div className="mt-7 flex flex-wrap gap-3">
            {skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-blue-500/20 bg-blue-500/10 px-5 py-3 text-sm text-blue-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
