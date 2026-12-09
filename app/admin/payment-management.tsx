
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase-browser";

type Payment = {
  id: string;
  source_type: string;
  source_record_id: string | null;
  client_name: string;
  client_email: string;
  client_phone: string | null;
  client_token: string;
  title: string;
  amount: number;
  currency: string;
  description: string;
  payment_instructions: string;
  due_date: string | null;
  status: string;
  payment_reference: string | null;
  proof_url: string | null;
  admin_note: string | null;
  work_status: string;
  appointment_duration_minutes: number | null;
  created_at: string;
  sent_at: string | null;
  paid_at: string | null;
};

type PaymentReport = {
  id: string;
  payment_request_id: string;
  payment_reference: string;
  proof_url: string | null;
  client_message: string | null;
  created_at: string;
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

const paymentStatuses = [
  "draft",
  "sent",
  "payment_reported",
  "paid",
  "rejected",
  "cancelled",
];

const workStatuses = [
  "accepted",
  "ongoing",
  "completed",
  "cancelled",
];

const initialForm = {
  amount: "",
  currency: "USD",
  description: "",
  payment_instructions: "",
  due_date: "",
  admin_note: "",
};

export default function PaymentManagement({
  adminId,
  appointments,
  enquiries,
  applications,
  services,
}: Props) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [reports, setReports] = useState<PaymentReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(initialForm);

  // Retain compatibility with the existing AdminPage props.
  void adminId;
  void appointments;
  void enquiries;
  void applications;
  void services;

  const loadPayments = useCallback(async () => {
    setLoading(true);

    const [paymentResult, reportResult] = await Promise.all([
      supabase
        .from("client_payment_requests")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("client_payment_reports")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (paymentResult.error) {
      setError(paymentResult.error.message);
    } else {
      setPayments((paymentResult.data || []) as Payment[]);
      setError("");
    }

    if (!reportResult.error) {
      setReports((reportResult.data || []) as PaymentReport[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void loadPayments();

    const channel = supabase
      .channel("mosco-payment-management")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "client_payment_requests",
        },
        () => void loadPayments()
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "client_payment_reports",
        },
        () => void loadPayments()
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadPayments]);

  const updateForm = (key: keyof typeof initialForm, value: string) => {
    setForm((old) => ({ ...old, [key]: value }));
  };

  const beginEdit = (payment: Payment) => {
    setEditingId(payment.id);
    setForm({
      amount: String(payment.amount ?? ""),
      currency: payment.currency || "USD",
      description: payment.description || "",
      payment_instructions: payment.payment_instructions || "",
      due_date: payment.due_date || "",
      admin_note: payment.admin_note || "",
    });
    setError("");
    setNotice("");
  };

  const cancelEdit = () => {
    setEditingId("");
    setForm(initialForm);
  };

  const sendPaymentRequest = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingId) {
      setError("Select a payment draft first.");
      return;
    }

    const payment = payments.find((p) => p.id === editingId);
    if (!payment) {
      setError("This payment draft could not be found. Refresh and try again.");
      return;
    }

    const amount = Number(form.amount);

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !form.description.trim() ||
      !form.payment_instructions.trim() ||
      form.payment_instructions.trim().startsWith("Admin:")
    ) {
      setError(
        "Enter a valid amount, description and your actual manual payment instructions before sending."
      );
      return;
    }

    if (
      payment.source_type === "meeting" &&
      payment.appointment_duration_minutes
    ) {
      const expectedAmount = payment.appointment_duration_minutes * 2;

      if (
        form.currency !== "USD" ||
        Math.abs(amount - expectedAmount) > 0.001
      ) {
        setError(
          `Appointment pricing is fixed at USD 20 per 10 minutes. This booking must be USD ${expectedAmount.toFixed(2)}.`
        );
        return;
      }
    }

    setSaving(true);
    setError("");
    setNotice("");

    const { error: updateError } = await supabase
      .from("client_payment_requests")
      .update({
        amount,
        currency: form.currency,
        description: form.description.trim(),
        payment_instructions: form.payment_instructions.trim(),
        due_date: form.due_date || null,
        admin_note: form.admin_note.trim() || null,
        status: "sent",
        updated_at: new Date().toISOString(),
      })
      .eq("id", editingId)
      .eq("status", "draft");

    if (updateError) {
      setError(updateError.message);
    } else {
      setNotice(
        "Payment request sent to the Resend email queue. Open WhatsApp below if you also want to message the client there."
      );
      cancelEdit();
      await loadPayments();
    }

    setSaving(false);
  };

  const changePaymentStatus = async (
    payment: Payment,
    status: string
  ) => {
    if (
      status === "paid" &&
      !window.confirm(
        "Have you checked your bank/payment account and verified that this transfer was actually received?"
      )
    ) {
      return;
    }

    if (
      status === "paid" &&
      payment.status !== "payment_reported" &&
      payment.status !== "sent"
    ) {
      setError("This payment cannot be verified in its current state.");
      return;
    }

    setError("");
    setNotice("");

    const { error: updateError } = await supabase
      .from("client_payment_requests")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", payment.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice(
      status === "paid"
        ? "Payment verified. The linked request has moved to Accepted."
        : `Payment request updated to ${status.replaceAll("_", " ")}.`
    );

    await loadPayments();
  };

  const changeWorkStatus = async (
    payment: Payment,
    workStatus: string
  ) => {
    if (payment.status !== "paid") {
      setError("Verify the client's payment before starting paid work.");
      return;
    }

    if (
      workStatus === "completed" &&
      !window.confirm("Confirm that this work or appointment has been delivered?")
    ) {
      return;
    }

    setError("");
    setNotice("");

    const { error: updateError } = await supabase
      .from("client_payment_requests")
      .update({
        work_status: workStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", payment.id)
      .eq("status", "paid");

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice(
      `Work status updated to ${workStatus.replaceAll("_", " ")}. The linked request and client email will also be updated.`
    );

    await loadPayments();
  };

  const money = (payment: Payment) =>
    `${payment.currency} ${Number(payment.amount).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const whatsappLink = (payment: Payment) => {
    const phone = (payment.client_phone || "").replace(/\D/g, "");
    if (!phone) return "";

    const reportUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/payment/report/${payment.id}?token=${payment.client_token}`
        : "";

    const message = [
      `Hello ${payment.client_name},`,
      "",
      `Your MOSCO Developer payment request is ready.`,
      `Item: ${payment.title}`,
      `Amount: ${money(payment)}`,
      "",
      "Payment instructions:",
      payment.payment_instructions,
      "",
      `Payment reference/report link: ${reportUrl}`,
      "",
      "Please send your payment reference after completing the transfer.",
    ].join("\n");

    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  const visible = useMemo(
    () =>
      payments.filter(
        (payment) => filter === "all" || payment.status === filter
      ),
    [payments, filter]
  );

  const reportFor = (paymentId: string) =>
    reports.filter((report) => report.payment_request_id === paymentId);

  const stats = [
    ["All requests", payments.length],
    ["Awaiting payment", payments.filter((p) => p.status === "sent").length],
    [
      "Reported payments",
      payments.filter((p) => p.status === "payment_reported").length,
    ],
    ["Verified payments", payments.filter((p) => p.status === "paid").length],
    [
      "Ongoing work",
      payments.filter((p) => p.work_status === "ongoing").length,
    ],
    [
      "Completed",
      payments.filter((p) => p.work_status === "completed").length,
    ],
  ];

  return (
    <div className="space-y-7 text-white">
      <div>
        <h2 className="text-2xl font-bold">Payment & Work Management</h2>
        <p className="mt-2 text-sm text-slate-400">
          Manage project quotations, published-service requests, training
          payments and appointment bookings from one place.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(([label, value]) => (
          <div
            key={String(label)}
            className="rounded-2xl border border-white/10 bg-[#101e31] p-5"
          >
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

      {editingId && (
        <form
          onSubmit={sendPaymentRequest}
          className="space-y-4 rounded-2xl border border-blue-500/30 bg-[#101e31] p-5 md:p-7"
        >
          <div>
            <h3 className="text-xl font-bold">Prepare client payment request</h3>
            <p className="mt-1 text-sm text-slate-400">
              Review the amount and instructions carefully. Sending queues the
              email through Resend.
            </p>
          </div>

          {(() => {
            const selected = payments.find((p) => p.id === editingId);
            if (!selected) return null;

            return (
              <div className="rounded-xl bg-[#07111f] p-4 text-sm">
                <p className="font-semibold">{selected.title}</p>
                <p className="mt-1 text-slate-400">
                  {selected.client_name} · {selected.client_email}
                </p>
                <p className="mt-1 text-slate-400">
                  Request type: {selected.source_type}
                </p>
                {selected.source_type === "meeting" && (
                  <p className="mt-2 text-amber-300">
                    Fixed appointment rate: USD 20 per 10 minutes.
                    {selected.appointment_duration_minutes
                      ? ` Duration: ${selected.appointment_duration_minutes} minutes. Required amount: USD ${(selected.appointment_duration_minutes * 2).toFixed(2)}.`
                      : ""}
                  </p>
                )}
              </div>
            );
          })()}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Quotation amount
              </label>
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={(e) => updateForm("amount", e.target.value)}
                className={input}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Currency
              </label>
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
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Payment description
            </label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => updateForm("description", e.target.value)}
              className={input}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-slate-300">
              Manual payment instructions
            </label>
            <textarea
              required
              rows={5}
              placeholder="Bank name, account name, account number, transfer reference and any other payment instructions."
              value={form.payment_instructions}
              onChange={(e) =>
                updateForm("payment_instructions", e.target.value)
              }
              className={input}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Due date (optional)
              </label>
              <input
                type="date"
                value={form.due_date}
                onChange={(e) => updateForm("due_date", e.target.value)}
                className={input}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Internal admin note (optional)
              </label>
              <input
                value={form.admin_note}
                onChange={(e) => updateForm("admin_note", e.target.value)}
                placeholder="Private note"
                className={input}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={saving} className={primary}>
              {saving ? "Sending..." : "Save quotation & send email"}
            </button>
            <button
              type="button"
              onClick={cancelEdit}
              className={secondary}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <section className="rounded-2xl border border-white/10 bg-[#101e31] p-5 md:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold">All client payment requests</h3>
            <p className="mt-1 text-sm text-slate-400">
              New appointment, project and training submissions automatically
              appear here as drafts.
            </p>
          </div>

          <div className="flex gap-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className={`${input} w-auto`}
            >
              <option value="all">All payment statuses</option>
              {paymentStatuses.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => void loadPayments()}
              className={secondary}
            >
              Refresh
            </button>
          </div>
        </div>

        {loading && (
          <p className="mb-4 text-sm text-slate-400">Refreshing records...</p>
        )}

        <div className="space-y-4">
          {visible.map((payment) => {
            const paymentReports = reportFor(payment.id);
            const waLink = whatsappLink(payment);

            return (
              <article
                key={payment.id}
                className="rounded-xl border border-white/10 bg-[#07111f] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h4 className="text-lg font-bold">{payment.title}</h4>
                    <p className="mt-1 text-sm text-slate-400">
                      {payment.client_name} · {payment.client_email}
                    </p>
                    {payment.client_phone && (
                      <p className="mt-1 text-sm text-slate-500">
                        WhatsApp/phone: {payment.client_phone}
                      </p>
                    )}
                    <p className="mt-2 text-2xl font-bold text-blue-300">
                      {money(payment)}
                    </p>
                  </div>

                  <div className="space-y-2 text-right">
                    <span className="block rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
                      Payment: {payment.status.replaceAll("_", " ")}
                    </span>
                    <span className="block rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">
                      Work: {payment.work_status.replaceAll("_", " ")}
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-sm text-slate-300">
                  <p>
                    <strong>Request type:</strong> {payment.source_type}
                  </p>
                  <p>
                    <strong>Description:</strong> {payment.description}
                  </p>
                  {payment.appointment_duration_minutes && (
                    <p>
                      <strong>Appointment duration:</strong>{" "}
                      {payment.appointment_duration_minutes} minutes
                    </p>
                  )}
                  <p className="whitespace-pre-wrap">
                    <strong>Payment instructions:</strong>
                    {"\n"}
                    {payment.payment_instructions}
                  </p>
                  {payment.due_date && (
                    <p>
                      <strong>Due:</strong> {payment.due_date}
                    </p>
                  )}
                  {payment.payment_reference && (
                    <p>
                      <strong>Payment reference:</strong>{" "}
                      {payment.payment_reference}
                    </p>
                  )}
                  {payment.admin_note && (
                    <p>
                      <strong>Admin note:</strong> {payment.admin_note}
                    </p>
                  )}
                  <p className="text-xs text-slate-500">
                    Created: {new Date(payment.created_at).toLocaleString()}
                  </p>
                </div>

                {paymentReports.length > 0 && (
                  <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                    <h5 className="font-semibold text-amber-200">
                      Client payment report
                    </h5>
                    {paymentReports.map((report) => (
                      <div key={report.id} className="mt-3 text-sm">
                        <p>
                          <strong>Reference:</strong>{" "}
                          {report.payment_reference}
                        </p>
                        {report.proof_url && (
                          <p className="mt-1">
                            <a
                              href={report.proof_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-300 underline"
                            >
                              View payment proof
                            </a>
                          </p>
                        )}
                        {report.client_message && (
                          <p className="mt-1 text-slate-300">
                            {report.client_message}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-slate-500">
                          Reported:{" "}
                          {new Date(report.created_at).toLocaleString()}
                        </p>
                      </div>
                    ))}
                    <p className="mt-3 text-xs text-amber-200">
                      Check your bank account independently before approving.
                    </p>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {payment.status === "draft" && (
                    <button
                      type="button"
                      className={primary}
                      onClick={() => beginEdit(payment)}
                    >
                      Prepare quotation & send
                    </button>
                  )}

                  {payment.status === "payment_reported" && (
                    <button
                      type="button"
                      className={primary}
                      onClick={() => void changePaymentStatus(payment, "paid")}
                    >
                      Verify transfer / Mark paid
                    </button>
                  )}

                  {payment.status === "sent" && (
                    <button
                      type="button"
                      className={primary}
                      onClick={() => void changePaymentStatus(payment, "paid")}
                    >
                      Mark paid after bank verification
                    </button>
                  )}

                  {["sent", "payment_reported"].includes(payment.status) && (
                    <button
                      type="button"
                      className={danger}
                      onClick={() =>
                        void changePaymentStatus(payment, "rejected")
                      }
                    >
                      Reject payment
                    </button>
                  )}

                  {!["paid", "cancelled", "rejected"].includes(
                    payment.status
                  ) && (
                    <button
                      type="button"
                      className={secondary}
                      onClick={() =>
                        void changePaymentStatus(payment, "cancelled")
                      }
                    >
                      Cancel request
                    </button>
                  )}

                  {payment.status === "paid" &&
                    payment.work_status !== "completed" &&
                    payment.work_status !== "cancelled" && (
                      <select
                        value={payment.work_status}
                        onChange={(e) =>
                          void changeWorkStatus(payment, e.target.value)
                        }
                        className={`${input} w-auto`}
                      >
                        {workStatuses
                          .filter(
                            (status) =>
                              status === "cancelled" ||
                              workStatuses.indexOf(status) >
                                workStatuses.indexOf(payment.work_status)
                          )
                          .map((status) => (
                            <option key={status} value={status}>
                              Move to {status.replaceAll("_", " ")}
                            </option>
                          ))}
                      </select>
                    )}

                  {waLink && (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noreferrer"
                      className={`${secondary} inline-flex items-center`}
                    >
                      Open WhatsApp message
                    </a>
                  )}
                </div>
              </article>
            );
          })}

          {!visible.length && (
            <p className="py-8 text-center text-slate-400">
              No payment requests found for this filter.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
