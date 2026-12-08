"use client";

import { FormEvent, useState } from "react";
import { supabase } from "../../lib/supabase-browser";

const email = "developer.mosco.dev@gmail.com";
const whatsappNumber = "2349030108446";

export default function ContactForm() {
  const [form, setForm] = useState({
    client_name: "",
    email: "",
    whatsapp: "",
    project_title: "",
    project_type: "Website development",
    delivery_date: "",
    budget: "",
    project_description: "",
    website: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  function update(
    field: keyof typeof form,
    value: string
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);

    // Simple honeypot field to catch basic automated submissions.
    if (form.website.trim()) {
      setSuccess(true);
      setMessage("Your request has been received.");
      return;
    }

    if (
      form.client_name.trim().length < 2 ||
      form.project_title.trim().length < 3 ||
      form.project_description.trim().length < 20
    ) {
      setMessage("Please complete the required fields with enough detail.");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("project_enquiries")
      .insert({
        client_name: form.client_name.trim(),
        email: form.email.trim().toLowerCase(),
        whatsapp: form.whatsapp.trim() || null,
        project_title: form.project_title.trim(),
        project_type: form.project_type,
        delivery_date: form.delivery_date || null,
        budget: form.budget.trim() || null,
        project_description: form.project_description.trim(),
        status: "pending",
      });

    setLoading(false);

    if (error) {
      console.error(error);
      setMessage(
        "We could not submit your request right now. Please try again or contact us on WhatsApp."
      );
      return;
    }

    setSuccess(true);
    setMessage(
      "Your project request has been submitted successfully. MOSCO Developer will review it and contact you."
    );

    setForm({
      client_name: "",
      email: "",
      whatsapp: "",
      project_title: "",
      project_type: "Website development",
      delivery_date: "",
      budget: "",
      project_description: "",
      website: "",
    });
  }

  const whatsappMessage = encodeURIComponent(
    "Hello MOSCO Developer, I would like to discuss a new project. Please guide me on how to get started."
  );

  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
        <div>
          <p className="font-mono text-sm uppercase tracking-[.3em] text-blue-400">
            MOSCO DEVELOPER / PROJECT DESK
          </p>

          <h1 className="mt-5 text-4xl font-bold leading-tight md:text-6xl">
            Let’s discuss your{" "}
            <span className="text-blue-500">next project.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">
            Submit your project requirements, budget and preferred
            delivery date. Your request goes directly to our project
            dashboard for review.
          </p>

          <div className="mt-10 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#101e31] p-6">
              <p className="text-sm text-slate-400">Email</p>
              <a
                href={`mailto:${email}?subject=Project%20Discussion`}
                className="mt-2 block break-all font-semibold text-blue-400"
              >
                {email}
              </a>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#101e31] p-6">
              <p className="text-sm text-slate-400">WhatsApp project desk</p>
              <p className="mt-2 font-semibold">
                Chat with MOSCO Developer
              </p>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex rounded-xl border border-blue-500 px-5 py-3 font-semibold text-blue-400 hover:bg-blue-600 hover:text-white"
              >
                Discuss on WhatsApp ↗
              </a>
            </div>

            <p className="text-sm leading-6 text-slate-500">
              Your project request is private. It is available to the
              authorized MOSCO Developer administrator for review.
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#101e31] p-6 md:p-9">
          <h2 className="text-2xl font-bold">Submit a project request</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Complete the form below. Fields marked * are required.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            {/* Honeypot: leave this field hidden from real visitors. */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "-10000px",
                width: "1px",
                height: "1px",
                overflow: "hidden",
              }}
            >
              <label>
                Website
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => update("website", e.target.value)}
                />
              </label>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Your full name *
              </label>
              <input
                required
                maxLength={100}
                value={form.client_name}
                onChange={(e) => update("client_name", e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-4 outline-none focus:border-blue-500"
                placeholder="Enter your name"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Email address *
              </label>
              <input
                required
                type="email"
                maxLength={254}
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-4 outline-none focus:border-blue-500"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                WhatsApp number
              </label>
              <input
                type="tel"
                maxLength={30}
                value={form.whatsapp}
                onChange={(e) => update("whatsapp", e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-4 outline-none focus:border-blue-500"
                placeholder="+234..."
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Project title *
              </label>
              <input
                required
                maxLength={150}
                value={form.project_title}
                onChange={(e) => update("project_title", e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-4 outline-none focus:border-blue-500"
                placeholder="E.g. Online shopping website"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Project category *
              </label>
              <select
                value={form.project_type}
                onChange={(e) => update("project_type", e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-4 outline-none focus:border-blue-500"
              >
                <option>Website development</option>
                <option>Mobile application</option>
                <option>E-commerce platform</option>
                <option>Fintech application</option>
                <option>API and backend development</option>
                <option>Website redesign</option>
                <option>Maintenance and support</option>
                <option>Other software project</option>
              </select>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Preferred delivery date
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={form.delivery_date}
                  onChange={(e) => update("delivery_date", e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-4 text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Estimated budget
                </label>
                <input
                  maxLength={100}
                  value={form.budget}
                  onChange={(e) => update("budget", e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-4 outline-none focus:border-blue-500"
                  placeholder="E.g. ₦300,000"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Explain your project in detail *
              </label>
              <textarea
                required
                minLength={20}
                maxLength={10000}
                rows={7}
                value={form.project_description}
                onChange={(e) =>
                  update("project_description", e.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-4 outline-none focus:border-blue-500"
                placeholder="Describe the features, pages, design, integrations and what you want the project to achieve..."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Submitting request..." : "Submit project request →"}
            </button>

            {message && (
              <p
                role="status"
                className={`rounded-xl p-4 text-sm leading-6 ${
                  success
                    ? "border border-green-500/30 bg-green-500/10 text-green-300"
                    : "border border-red-500/30 bg-red-500/10 text-red-300"
                }`}
              >
                {message}
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  );
        }
