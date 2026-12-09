
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { supabase } from "../../../../lib/supabase-browser";

type PublicPayment = {
  title: string;
  amount: number;
  currency: string;
  description: string;
  payment_instructions: string;
  due_date: string | null;
  status: string;
  client_name: string;
};

const field =
  "w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-blue-500";

export default function ClientPaymentReportPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();

  const paymentId = params.id;
  const token = searchParams.get("token") || "";

  const [payment, setPayment] = useState<PublicPayment | null>(null);
  const [reference, setReference] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!paymentId || !token) {
        setError("This payment link is incomplete or invalid.");
        setLoading(false);
        return;
      }

      const { data, error: requestError } = await supabase.rpc(
        "get_client_payment_request",
        {
          p_payment_id: paymentId,
          p_token: token,
        }
      );

      if (!active) return;

      if (requestError) {
        setError(requestError.message);
      } else {
        const record = Array.isArray(data) ? data[0] : data;
        if (!record) {
          setError("This payment request could not be found or is no longer available.");
        } else {
          setPayment(record as PublicPayment);
          if (record.status === "payment_reported") setSuccess(true);
        }
      }

      setLoading(false);
    };

    void load();

    return () => {
      active = false;
    };
  }, [paymentId, token]);

  const submitReport = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (reference.trim().length < 2) {
      setError("Enter the bank transfer or payment reference.");
      return;
    }

    setSubmitting(true);

    const { error: reportError } = await supabase.rpc(
      "submit_client_payment_report",
      {
        p_payment_id: paymentId,
        p_token: token,
        p_payment_reference: reference.trim(),
        p_proof_url: proofUrl.trim() || null,
        p_client_message: message.trim() || null,
      }
    );

    if (reportError) {
      setError(reportError.message);
    } else {
      setSuccess(true);
      setPayment((old) =>
        old ? { ...old, status: "payment_reported" } : old
      );
    }

    setSubmitting(false);
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] p-6 text-white">
        Loading payment details...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-12 text-white">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold tracking-[0.25em] text-blue-400">
            MOSCO DEVELOPER
          </p>
          <h1 className="mt-3 text-3xl font-bold">Payment confirmation</h1>
          <p className="mt-2 text-slate-400">
            Submit your transfer reference after making the manual payment.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {payment && (
          <section className="space-y-5 rounded-2xl border border-white/10 bg-[#101e31] p-6">
            <div>
              <p className="text-sm text-slate-400">Payment for</p>
              <h2 className="mt-1 text-xl font-bold">{payment.title}</h2>
              <p className="mt-2 text-3xl font-bold text-blue-300">
                {payment.currency}{" "}
                {Number(payment.amount).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>

            <div className="rounded-xl bg-[#07111f] p-4">
              <p className="text-sm font-semibold text-slate-300">
                Payment instructions
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">
                {payment.payment_instructions}
              </p>
            </div>

            <div className="text-sm text-slate-400">
              <p>{payment.description}</p>
              {payment.due_date && (
                <p className="mt-2">Due date: {payment.due_date}</p>
              )}
            </div>

            {success || payment.status === "paid" ? (
              <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-5">
                <h3 className="font-bold text-green-300">
                  {payment.status === "paid"
                    ? "Payment confirmed"
                    : "Payment report received"}
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  {payment.status === "paid"
                    ? "MOSCO Developer has confirmed your payment."
                    : "Thank you. Your payment reference has been submitted. The admin will check the account manually before confirming it."}
                </p>
              </div>
            ) : (
              <form onSubmit={submitReport} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Bank transfer / payment reference
                  </label>
                  <input
                    required
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="Enter your transfer reference"
                    className={field}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Payment proof link (optional)
                  </label>
                  <input
                    type="url"
                    value={proofUrl}
                    onChange={(e) => setProofUrl(e.target.value)}
                    placeholder="Paste a secure link to your receipt, if available"
                    className={field}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Additional message (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Add any information about your transfer"
                    className={field}
                  />
                </div>

                <button
                  disabled={submitting}
                  className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "I have made the payment"}
                </button>

                <p className="text-xs leading-5 text-slate-500">
                  Submitting this form does not automatically confirm payment.
                  Your payment will remain pending until MOSCO Developer
                  verifies receipt.
                </p>
              </form>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
