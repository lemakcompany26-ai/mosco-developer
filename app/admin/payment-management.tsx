
"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase-browser";

type Payment = {
  id: string;
  source_type: string;
  source_record_id: string | null;
  client_name: string;
  client_email: string;
  title: string;
  amount: number;
  currency: string;
  description: string;
  payment_instructions: string;
  due_date: string | null;
  status: string;
  payment_reference: string | null;
  admin_note: string | null;
  created_at: string;
  sent_at: string | null;
  paid_at: string | null;
};

type Props = {
  adminId: string;
  appointments: any[];
  enquiries: any[];
  applications: any[];
  services: any[];
};

const input =
  "w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-blue-500";

const primary =
  "rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50";

const secondary =
  "rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-200";

const danger =
  "rounded-xl border border-red-500/30 px-4 py-2 text-sm text-red-300";

const statuses = [
  "draft",
  "sent",
  "payment_reported",
  "paid",
  "rejected",
  "cancelled",
];

export default function PaymentManagement({
  adminId,
  appointments,
  enquiries,
  applications,
  services,
}: Props) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");

  const [form, setForm] = useState({
    source_type: "other",
    source_record_id: "",
    client_name: "",
    client_email: "",
    title: "",
    amount: "",
    currency: "USD",
    description: "",
    payment_instructions: "",
    due_date: "",
  });

  const loadPayments = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("client_payment_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setPayments((data || []) as Payment[]);
      setError("");
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void loadPayments();

    const channel = supabase
      .channel("mosco-client-payment-requests")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "client_payment_requests",
        },
        () => {
          void loadPayments();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadPayments]);

  const updateForm = (key: string, value: string) => {
    setForm((old) => ({ ...old, [key]: value }));
  };

  const chooseSource = (value: string) => {
    const [type, id] = value.split("|");
    let record: any = null;

    if (type === "meeting") {
      record = appointments.find((x) => x.id === id);
    } else if (type === "project") {
      record = enquiries.find((x) => x.id === id);
    } else if (type === "training") {
      record = applications.find((x) => x.id === id);
    }

    if (!record) {
      setForm((old) => ({
        ...old,
        source_type: type || "other",
        source_record_id: id || "",
      }));
      return;
    }

    setForm((old) => ({
      ...old,
      source_type: type,
      source_record_id: id,
      client_name:
        record.full_name || record.client_name || old.client_name,
      client_email: record.email || old.client_email,
      title:
        type === "meeting"
          ? `${record.meeting_type || "Meeting"} booking`
          : type === "project"
            ? record.project_title || "Project request"
            : services.find((s) => s.id === record.programme_id)?.title ||
              "Training programme",
      description:
        type === "meeting"
          ? `Payment for ${record.meeting_type || "meeting"} booking.`
          : type === "project"
            ? record.project_description || ""
            : "Payment for training programme.",
    }));
  };

  const createRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const amount = Number(form.amount);

    if (
      !form.client_name.trim() ||
      !form.client_email.trim() ||
      !form.title.trim() ||
      !form.description.trim() ||
      !form.payment_instructions.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setError("Complete all required fields and enter a valid amount.");
      return;
    }

    setSaving(true);

    const { data, error } = await supabase
      .from("client_payment_requests")
      .insert({
        source_type: form.source_type,
        source_record_id: form.source_record_id || null,
        client_name: form.client_name.trim(),
        client_email: form.client_email.trim(),
        title: form.title.trim(),
        amount,
        currency: form.currency,
        description: form.description.trim(),
        payment_instructions: form.payment_instructions.trim(),
        due_date: form.due_date || null,
        created_by: adminId,
        status: "draft",
      })
      .select("id")
      .single();

    if (error) {
      setError(error.message);
      setSaving(false);
      return;
    }

    // Sending the request changes its status to "sent".
    // The database trigger queues the Resend email.
    const result = await supabase
      .from("client_payment_requests")
      .update({ status: "sent" })
      .eq("id", data.id);

    if (result.error) {
      setError(
        `Request saved as draft, but sending failed: ${result.error.message}`
      );
    } else {
      setNotice("Payment request sent to the email queue.");
      setForm({
        source_type: "other",
        source_record_id: "",
        client_name: "",
        client_email: "",
        title: "",
        amount: "",
        currency: "USD",
        description: "",
        payment_instructions: "",
        due_date: "",
      });
    }

    setSaving(false);
    await loadPayments();
  };

  const changeStatus = async (id: string, status: string) => {
    if (
      status === "paid" &&
      !window.confirm("Confirm that you have manually verified this payment?")
    ) {
      return;
    }

    setError("");
    setNotice("");

    const { error } = await supabase
      .from("client_payment_requests")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setNotice(
      status === "paid"
        ? "Payment marked as paid. Confirmation email has been queued."
        : `Payment request updated to ${status.replaceAll("_", " ")}.`
    );

    await loadPayments();
  };

  const visible = payments.filter(
    (p) => filter === "all" || p.status === filter
  );

  const money = (p: Payment) =>
    `${p.currency} ${Number(p.amount).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <div className="space-y-7">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["All requests", payments.length],
          ["Awaiting payment", payments.filter((p) => p.status === "sent").length],
          ["Reported payments", payments.filter((p) => p.status === "payment_reported").length],
          ["Verified payments", payments.filter((p) => p.status === "paid").length],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-2xl border border-white/10 bg-[#101e31] p-5">
            <p className="text-sm text-slate-400">{label}</p>
            <p className="mt-3 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
          {notice}
        </div>
      )}

      <form
        onSubmit={createRequest}
        className="space-y-4 rounded-2xl border border-white/10 bg-[#101e31] p-5 md:p-7"
      >
        <h2 className="text-xl font-bold">Create and send a payment request</h2>
        <p className="text-sm text-slate-400">
          Create an invoice for a client. The client receives payment
          instructions by email. Verify payments manually before marking them
          as paid.
        </p>

        <div>
          <label className="mb-2 block text-sm text-slate-300">
            Link to an existing request (optional)
          </label>
          <select
            value={
              form.source_record_id
                ? `${form.source_type}|${form.source_record_id}`
                : ""
            }
            onChange={(e) => chooseSource(e.target.value)}
            className={input}
          >
            <option value="">No linked record / Other</option>
            {appointments.map((x) => (
              <option key={x.id} value={`meeting|${x.id}`}>
                Booking — {x.full_name} ({x.email})
              </option>
            ))}
            {enquiries.map((x) => (
              <option key={x.id} value={`project|${x.id}`}>
                Project — {x.client_name} ({x.project_title})
              </option>
            ))}
            {applications.map((x) => (
              <option key={x.id} value={`training|${x.id}`}>
                Training — {x.full_name} ({x.application_number})
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            placeholder="Client full name"
            value={form.client_name}
            onChange={(e) => updateForm("client_name", e.target.value)}
            className={input}
          />
          <input
            required
            type="email"
            placeholder="Client email"
            value={form.client_email}
            onChange={(e) => updateForm("client_email", e.target.value)}
            className={input}
          />
        </div>

        <input
          required
          placeholder="Invoice / payment title"
          value={form.title}
          onChange={(e) => updateForm("title", e.target.value)}
          className={input}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) => updateForm("amount", e.target.value)}
            className={input}
          />
          <select
            value={form.currency}
            onChange={(e) => updateForm("currency", e.target.value)}
            className={input}
          >
            {["USD", "NGN", "GBP", "EUR", "CAD", "GHS", "KES", "ZAR"].map(
              (currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              )
            )}
          </select>
        </div>

        <textarea
          required
          rows={3}
          placeholder="What is this payment for?"
          value={form.description}
          onChange={(e) => updateForm("description", e.target.value)}
          className={input}
        />

        <textarea
          required
          rows={5}
          placeholder="Manual payment instructions: bank name, account name, account number, transfer reference, or other approved payment details."
          value={form.payment_instructions}
          onChange={(e) => updateForm("payment_instructions", e.target.value)}
          className={input}
        />

        <div>
          <label className="mb-2 block text-sm text-slate-300">
            Payment due date (optional)
          </label>
          <input
            type="date"
            value={form.due_date}
            onChange={(e) => updateForm("due_date", e.target.value)}
            className={input}
          />
        </div>

        <button disabled={saving} className={primary} type="submit">
          {saving ? "Creating request..." : "Create and send payment request"}
        </button>
      </form>

      <section className="rounded-2xl border border-white/10 bg-[#101e31] p-5 md:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Client payment requests</h2>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className={`${input} w-auto`}
          >
            <option value="all">All statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>

        {loading && <p className="mb-4 text-sm text-slate-400">Refreshing payments...</p>}

        <div className="space-y-4">
          {visible.map((p) => (
            <article
              key={p.id}
              className="rounded-xl border border-white/10 bg-[#07111f] p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">{p.title}</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {p.client_name} · {p.client_email}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-blue-300">
                    {money(p)}
                  </p>
                </div>
                <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
                  {p.status.replaceAll("_", " ")}
                </span>
              </div>

              <div className="mt-4 space-y-2 text-sm text-slate-300">
                <p><strong>Type:</strong> {p.source_type}</p>
                <p><strong>Description:</strong> {p.description}</p>
                <p className="whitespace-pre-wrap">
                  <strong>Payment instructions:</strong>{"\n"}
                  {p.payment_instructions}
                </p>
                {p.due_date && <p><strong>Due:</strong> {p.due_date}</p>}
                {p.payment_reference && (
                  <p><strong>Reference:</strong> {p.payment_reference}</p>
                )}
                {p.admin_note && <p><strong>Admin note:</strong> {p.admin_note}</p>}
                <p className="text-xs text-slate-500">
                  Created: {new Date(p.created_at).toLocaleString()}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {p.status === "draft" && (
                  <button
                    type="button"
                    className={primary}
                    onClick={() => changeStatus(p.id, "sent")}
                  >
                    Send request
                  </button>
                )}

                {["sent", "payment_reported"].includes(p.status) && (
                  <>
                    <button
                      type="button"
                      className={primary}
                      onClick={() => changeStatus(p.id, "paid")}
                    >
                      Verify payment / Mark paid
                    </button>
                    <button
                      type="button"
                      className={danger}
                      onClick={() => changeStatus(p.id, "rejected")}
                    >
                      Reject
                    </button>
                  </>
                )}

                {!["paid", "cancelled", "rejected"].includes(p.status) && (
                  <button
                    type="button"
                    className={secondary}
                    onClick={() => changeStatus(p.id, "cancelled")}
                  >
                    Cancel request
                  </button>
                )}
              </div>
            </article>
          ))}

          {!visible.length && (
            <p className="py-8 text-center text-slate-400">
              No payment requests found.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
