
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact | Hire MOSCO Developer",
  description: "Contact MOSCO Developer to discuss your next web project."
};

const email = "developer.mosco.dev@gmail.com";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <section className="mx-auto grid max-w-6xl gap-14 px-6 py-24 md:grid-cols-2">
        <div>
          <p className="font-mono text-sm uppercase tracking-[.3em] text-blue-400">
            Let's work together
          </p>

          <h1 className="mt-5 text-5xl font-bold leading-tight md:text-7xl">
            Have an idea?{" "}
            <span className="text-blue-500">Let's build it.</span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-400">
            Tell me about your business, your goals and the digital
            solution you need. Let's discuss how to bring your idea
            to life.
          </p>

          <div className="mt-12 space-y-5">
            <div className="rounded-2xl border border-white/10 bg-[#101e31] p-6">
              <p className="text-sm text-slate-400">Email me directly</p>
              <a
                href={`mailto:${email}?subject=Project%20Enquiry`}
                className="mt-2 block break-all text-lg font-semibold text-blue-400 hover:text-blue-300"
              >
                {email}
              </a>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#101e31] p-6">
              <p className="text-sm text-slate-400">Project enquiries</p>
              <p className="mt-2 text-lg font-semibold">
                Websites · Applications · E-commerce · APIs
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#101e31] p-8 md:p-10">
          <h2 className="text-2xl font-bold">Start a conversation</h2>
          <p className="mt-3 leading-7 text-slate-400">
            Click below to open your email app with a project enquiry
            addressed to MOSCO Developer.
          </p>

          <a
            href={`mailto:${email}?subject=New%20Project%20Enquiry&body=Hello%20MOSCO%2C%0A%0AI%20would%20like%20to%20discuss%20a%20project.%0A%0AProject%20details%3A%0A%0ABudget%3A%0A%0ATimeline%3A%0A`}
            className="mt-8 flex w-full items-center justify-center rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-500"
          >
            Send a project enquiry ↗
          </a>

          <p className="mt-6 text-sm leading-6 text-slate-500">
            A dedicated online contact form with message delivery and
            enquiry management will be added when we connect the backend.
          </p>
        </div>
      </section>
    </main>
  );
}
