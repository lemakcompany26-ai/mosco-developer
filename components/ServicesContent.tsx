
"use client";

import { FormEvent, useEffect, useState } from "react";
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

type RequestForm = {
  client_name: string;
  client_email: string;
  client_phone: string;
  client_whatsapp: string;
  project_details: string;
  requested_budget: string;
  requested_deadline: string;
};

const initialForm: RequestForm = {
  client_name: "",
  client_email: "",
  client_phone: "",
  client_whatsapp: "",
  project_details: "",
  requested_budget: "",
  requested_deadline: "",
};

function formatPrice(service: Service) {
  if (service.price_type === "quote") {
    return service.price_label || "Request a quote";
  }

  if (service.price_usd === null) {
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

  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [requestForm, setRequestForm] = useState<RequestForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [requestSuccess, setRequestSuccess] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadServices() {
      const { data, error } = await supabase
        .from("developer_services")
        .select("*")
        .eq("active", true)
        .order("sort_order", { ascending: true });

      if (!mounted) return;

      if (error) {
        console.error("Services loading error:", error);
        setError("Services could not be loaded right now.");
      } else {
        setServices((data || []) as Service[]);
      }

      setLoading(false);
    }

    loadServices();

    return () => {
      mounted = false;
    };
  }, []);

  function updateRequestForm(key: keyof RequestForm, value: string) {
    setRequestForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function openRequest(service: Service) {
    setSelectedService(service);
    setRequestForm(initialForm);
    setRequestMessage("");
    setRequestSuccess(false);
  }

  function closeRequest() {
    if (submitting) return;

    setSelectedService(null);
    setRequestMessage("");
    setRequestSuccess(false);
  }

  async function submitServiceRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedService || submitting) return;

    setSubmitting(true);
    setRequestMessage("");
    setRequestSuccess(false);

    const payload = {
      service_id: selectedService.id,
      service_title: selectedService.title,
      client_name: requestForm.client_name.trim(),
      client_email: requestForm.client_email.trim().toLowerCase(),
      client_phone: requestForm.client_phone.trim() || null,
      client_whatsapp: requestForm.client_whatsapp.trim() || null,
      project_details: requestForm.project_details.trim(),
      requested_budget: requestForm.requested_budget.trim() || null,
      requested_deadline: requestForm.requested_deadline || null,
      status: "pending",
      payment_status: "unpaid",
      work_status: "awaiting_payment",
    };

    try {
      const { error } = await supabase
        .from("service_requests")
        .insert(payload);

      if (error) throw error;

      setRequestSuccess(true);
      setRequestMessage(
        "Your service request has been submitted successfully. Your requirements will be reviewed and a quotation will be sent to your email."
      );

      setRequestForm(initialForm);
      setSelectedService(null);
    } catch (err) {
      console.error("Service request submission error:", err);

      setRequestSuccess(false);
      setRequestMessage(
        err instanceof Error
          ? err.message
          : "Your request could not be submitted. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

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
                        <span className="font-mono text-xs text-blue-400">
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
                          {service.features.map((feature, featureIndex) => (
                            <li
                              key={`${service.id}-${featureIndex}`}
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

                      <button
                        type="button"
                        onClick={() => openRequest(service)}
                        className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
                      >
                        Request this service ↗
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}

        {requestMessage && (
          <div
            role="status"
            className={`mb-8 rounded-xl border p-5 text-sm leading-7 ${
              requestSuccess
                ? "border-green-500/30 bg-green-500/10 text-green-300"
                : "border-red-500/30 bg-red-500/10 text-red-300"
            }`}
          >
            {requestMessage}
          </div>
        )}

        {selectedService && (
          <section
            id="service-request"
            className="mb-16 rounded-3xl border border-blue-500/30 bg-[#101e31] p-6 md:p-10"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs tracking-[.2em] text-blue-400">
                  MOSCO DEVELOPER / SERVICE REQUEST
                </p>

                <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                  Request {selectedService.title}
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-400">
                  Tell us what you need. Your requirements will be reviewed
                  before a final quotation and payment instructions are sent.
                </p>
              </div>

              <button
                type="button"
                onClick={closeRequest}
                disabled={submitting}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:border-red-400 hover:text-red-300 disabled:opacity-50"
              >
                Close
              </button>
            </div>

            <div className="mt-6 rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
              <p className="text-sm text-slate-400">Selected service</p>

              <p className="mt-1 font-bold text-blue-300">
                {selectedService.title}
              </p>

              <p className="mt-2 text-sm text-slate-300">
                Displayed price: {formatPrice(selectedService)}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                The final quotation will be confirmed after reviewing your
                requirements.
              </p>
            </div>

            <form onSubmit={submitServiceRequest} className="mt-8 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Full name *
                  </label>

                  <input
                    required
                    minLength={2}
                    maxLength={120}
                    value={requestForm.client_name}
                    onChange={(e) =>
                      updateRequestForm("client_name", e.target.value)
                    }
                    placeholder="Your full name"
                    autoComplete="name"
                    className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-blue-500"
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
                    value={requestForm.client_email}
                    onChange={(e) =>
                      updateRequestForm("client_email", e.target.value)
                    }
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Phone number
                  </label>

                  <input
                    maxLength={30}
                    value={requestForm.client_phone}
                    onChange={(e) =>
                      updateRequestForm("client_phone", e.target.value)
                    }
                    placeholder="+234..."
                    autoComplete="tel"
                    className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    WhatsApp number
                  </label>

                  <input
                    maxLength={30}
                    value={requestForm.client_whatsapp}
                    onChange={(e) =>
                      updateRequestForm("client_whatsapp", e.target.value)
                    }
                    placeholder="+234..."
                    className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Your budget (optional)
                  </label>

                  <input
                    maxLength={100}
                    value={requestForm.requested_budget}
                    onChange={(e) =>
                      updateRequestForm("requested_budget", e.target.value)
                    }
                    placeholder="e.g. $500"
                    className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Preferred delivery date (optional)
                  </label>

                  <input
                    type="date"
                    min={new Date().toLocaleDateString("en-CA")}
                    value={requestForm.requested_deadline}
                    onChange={(e) =>
                      updateRequestForm("requested_deadline", e.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Describe what you need *
                </label>

                <textarea
                  required
                  minLength={10}
                  maxLength={10000}
                  rows={6}
                  value={requestForm.project_details}
                  onChange={(e) =>
                    updateRequestForm("project_details", e.target.value)
                  }
                  placeholder="Explain your requirements, expected features, goals and any important details..."
                  className="w-full resize-y rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {submitting ? "Submitting request..." : "Submit service request"}
              </button>

              <p className="text-xs leading-6 text-slate-500">
                No automatic payment is taken when you submit this form.
                Your request will be reviewed, and manual payment instructions
                will be sent after your quotation is prepared.
              </p>
            </form>
          </section>
        )}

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
