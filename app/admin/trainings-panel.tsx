
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../../lib/supabase-browser";

type Program = {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  duration: string;
  level: string;
  learning_format: string;
  prerequisites: string | null;
  syllabus: string[] | null;
  active: boolean;
  sort_order: number;
};

type Application = {
  id: string;
  application_number: string;
  full_name: string;
  email: string;
  phone: string;
  whatsapp: string | null;
  country: string;
  city: string | null;
  programme_id: string;
  education_level: string;
  current_occupation: string | null;
  experience_level: string;
  previous_experience: string | null;
  learning_goals: string;
  motivation: string;
  weekly_availability: string;
  preferred_schedule: string;
  interview_preference: string;
  timezone: string | null;
  portfolio_url: string | null;
  answers: Record<string, unknown> | null;
  status: string;
  created_at: string;
};

const EMPTY_PROGRAM = {
  title: "",
  short_description: "",
  description: "",
  duration: "",
  level: "Beginner",
  learning_format: "Online",
  prerequisites: "",
  syllabus: "",
  sort_order: "0",
};

const panel =
  "rounded-2xl border border-white/10 bg-[#101e31] p-5 md:p-7";

const field =
  "w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-blue-500";

const primary =
  "rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50";

const secondary =
  "rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-200 transition hover:border-blue-400";

const danger =
  "rounded-xl border border-red-500/30 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/10";

const APPLICATION_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "reviewing", label: "Reviewing" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "waitlisted", label: "Waitlisted" },
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString();
}

export default function TrainingsPanel() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [form, setForm] = useState(EMPTY_PROGRAM);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [view, setView] = useState<"programs" | "applications">(
    "applications"
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [programResult, applicationResult] = await Promise.all([
        supabase
          .from("training_programs")
          .select("*")
          .order("sort_order", { ascending: true }),

        supabase
          .from("training_applications")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

      if (programResult.error) {
        throw new Error(programResult.error.message);
      }

      if (applicationResult.error) {
        throw new Error(applicationResult.error.message);
      }

      setPrograms((programResult.data || []) as Program[]);
      setApplications((applicationResult.data || []) as Application[]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load training data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function updateForm(
    key: keyof typeof EMPTY_PROGRAM,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function editProgram(item: Program) {
    setEditingId(item.id);

    setForm({
      title: item.title || "",
      short_description: item.short_description || "",
      description: item.description || "",
      duration: item.duration || "",
      level: item.level || "Beginner",
      learning_format: item.learning_format || "Online",
      prerequisites: item.prerequisites || "",
      syllabus: (item.syllabus || []).join("\n"),
      sort_order: String(item.sort_order ?? 0),
    });

    setView("programs");
    setError("");
    setNotice("Editing selected training programme.");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_PROGRAM);
  }

  async function saveProgram(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setNotice("");

    if (
      !form.title.trim() ||
      !form.short_description.trim() ||
      !form.description.trim() ||
      !form.duration.trim()
    ) {
      setError(
        "Complete the programme title, descriptions and duration."
      );
      return;
    }

    const payload = {
      title: form.title.trim(),
      slug: slugify(form.title),
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      duration: form.duration.trim(),
      level: form.level,
      learning_format: form.learning_format,
      prerequisites: form.prerequisites.trim() || null,
      syllabus: form.syllabus
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      sort_order: Number(form.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };

    setSaving(true);

    try {
      const result = editingId
        ? await supabase
            .from("training_programs")
            .update(payload)
            .eq("id", editingId)
        : await supabase
            .from("training_programs")
            .insert({
              ...payload,
              active: false,
            });

      if (result.error) {
        throw new Error(result.error.message);
      }

      const wasEditing = Boolean(editingId);

      resetForm();

      setNotice(
        wasEditing
          ? "Training programme updated successfully."
          : "Programme created as inactive. Activate it when ready."
      );

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save the programme."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleProgram(item: Program) {
    setError("");
    setNotice("");

    const { error } = await supabase
      .from("training_programs")
      .update({
        active: !item.active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (error) {
      setError(error.message);
      return;
    }

    setNotice(
      item.active
        ? "Programme deactivated."
        : "Programme activated and made visible on the training page."
    );

    await loadData();
  }

  async function deleteProgram(item: Program) {
    const confirmed = window.confirm(
      `Delete "${item.title}"? Applications already submitted may refer to this programme.`
    );

    if (!confirmed) return;

    setError("");
    setNotice("");

    const { error } = await supabase
      .from("training_programs")
      .delete()
      .eq("id", item.id);

    if (error) {
      setError(error.message);
      return;
    }

    if (editingId === item.id) {
      resetForm();
    }

    setNotice("Training programme deleted.");

    await loadData();
  }

  async function updateApplicationStatus(
    id: string,
    status: string
  ) {
    setError("");
    setNotice("");

    const { error } = await supabase
      .from("training_applications")
      .update({ status })
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setNotice("Application status updated successfully.");

    await loadData();
  }

  function programTitle(id: string) {
    return (
      programs.find((program) => program.id === id)?.title ||
      "Programme no longer available"
    );
  }

  function contactEmail(item: Application) {
    const subject = encodeURIComponent(
      "Your MOSCO Developer training application"
    );

    const body = encodeURIComponent(
      `Hello ${item.full_name},

Thank you for applying to MOSCO Developer Academy.

We are contacting you regarding your training application (${item.application_number}).

Regards,
MOSCO Developer Academy`
    );

    window.location.href =
      `mailto:${item.email}?subject=${subject}&body=${body}`;
  }

  function contactWhatsApp(item: Application) {
    const number = (item.whatsapp || item.phone || "").replace(
      /\D/g,
      ""
    );

    if (!number) {
      setError("No WhatsApp or phone number was provided.");
      return;
    }

    const message = encodeURIComponent(
      `Hello ${item.full_name}, this is MOSCO Developer Academy. We are contacting you about your training application ${item.application_number}.`
    );

    window.open(
      `https://wa.me/${number}?text=${message}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={panel}>
          <p className="text-sm text-slate-400">
            Total programmes
          </p>
          <p className="mt-2 text-3xl font-bold">
            {programs.length}
          </p>
        </div>

        <div className={panel}>
          <p className="text-sm text-slate-400">
            Active programmes
          </p>
          <p className="mt-2 text-3xl font-bold text-green-300">
            {programs.filter((program) => program.active).length}
          </p>
        </div>

        <div className={panel}>
          <p className="text-sm text-slate-400">
            Applications received
          </p>
          <p className="mt-2 text-3xl font-bold">
            {applications.length}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setView("applications")}
          className={
            view === "applications" ? primary : secondary
          }
        >
          Training applications ({applications.length})
        </button>

        <button
          type="button"
          onClick={() => setView("programs")}
          className={view === "programs" ? primary : secondary}
        >
          Manage programmes ({programs.length})
        </button>

        <button
          type="button"
          onClick={() => void loadData()}
          disabled={loading}
          className={secondary}
        >
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300"
        >
          {notice}
        </div>
      )}

      {loading && (
        <p className="text-sm text-slate-400">
          Loading training data...
        </p>
      )}

      {/* PROGRAMME MANAGEMENT */}
      {view === "programs" && (
        <>
          <form
            onSubmit={saveProgram}
            className={`${panel} space-y-4`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-blue-300">
                  MOSCO DEVELOPER ACADEMY
                </p>

                <h2 className="mt-1 text-xl font-bold">
                  {editingId
                    ? "Edit training programme"
                    : "Create training programme"}
                </h2>
              </div>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className={secondary}
                >
                  Cancel editing
                </button>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Programme title
              </label>

              <input
                className={field}
                required
                maxLength={160}
                placeholder="e.g. Full-Stack Web Development"
                value={form.title}
                onChange={(event) =>
                  updateForm("title", event.target.value)
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Short description
              </label>

              <textarea
                className={field}
                required
                rows={2}
                placeholder="Short description displayed on programme cards"
                value={form.short_description}
                onChange={(event) =>
                  updateForm(
                    "short_description",
                    event.target.value
                  )
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Full description
              </label>

              <textarea
                className={field}
                required
                rows={5}
                placeholder="Explain what students will learn and achieve."
                value={form.description}
                onChange={(event) =>
                  updateForm("description", event.target.value)
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Duration
              </label>

              <input
                className={field}
                required
                placeholder="e.g. 12 weeks"
                value={form.duration}
                onChange={(event) =>
                  updateForm("duration", event.target.value)
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Difficulty level
                </label>

                <select
                  className={field}
                  value={form.level}
                  onChange={(event) =>
                    updateForm("level", event.target.value)
                  }
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                  <option>All levels</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Learning format
                </label>

                <select
                  className={field}
                  value={form.learning_format}
                  onChange={(event) =>
                    updateForm(
                      "learning_format",
                      event.target.value
                    )
                  }
                >
                  <option>Online</option>
                  <option>In-person</option>
                  <option>Hybrid</option>
                  <option>Self-paced</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Prerequisites
              </label>

              <textarea
                className={field}
                rows={2}
                placeholder="Optional entry requirements"
                value={form.prerequisites}
                onChange={(event) =>
                  updateForm("prerequisites", event.target.value)
                }
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Syllabus
              </label>

              <textarea
                className={field}
                rows={7}
                placeholder={
                  "Enter one topic per line:\nIntroduction\nPractical projects\nFinal assessment"
                }
                value={form.syllabus}
                onChange={(event) =>
                  updateForm("syllabus", event.target.value)
                }
              />

              <p className="mt-2 text-xs text-slate-500">
                Each line will be saved as a separate syllabus topic.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Display order
              </label>

              <input
                className={field}
                type="number"
                value={form.sort_order}
                onChange={(event) =>
                  updateForm("sort_order", event.target.value)
                }
              />
            </div>

            <button
              disabled={saving}
              className={primary}
              type="submit"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save programme changes"
                  : "Create programme"}
            </button>

            <p className="text-xs text-slate-500">
              New programmes are created inactive. Activate them
              after reviewing their details to make them visible on
              the public training page.
            </p>
          </form>

          {/* Existing programmes */}
          <div className={panel}>
            <div className="mb-5">
              <h2 className="text-xl font-bold">
                All training programmes
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Edit, publish, hide or remove your academy programmes.
              </p>
            </div>

            <div className="space-y-5">
              {programs.map((item) => (
                <article
                  key={item.id}
                  className="border-b border-white/10 pb-5 last:border-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        {item.duration} · {item.level} ·{" "}
                        {item.learning_format}
                      </p>

                      <p className="mt-2 text-sm text-slate-300">
                        {item.short_description}
                      </p>

                      <span
                        className={`mt-3 inline-block rounded-full px-3 py-1 text-xs ${
                          item.active
                            ? "bg-green-500/10 text-green-300"
                            : "bg-yellow-500/10 text-yellow-300"
                        }`}
                      >
                        {item.active
                          ? "Active — visible publicly"
                          : "Inactive — hidden publicly"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => editProgram(item)}
                      className={secondary}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => void toggleProgram(item)}
                      className={secondary}
                    >
                      {item.active ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      type="button"
                      onClick={() => void deleteProgram(item)}
                      className={danger}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {!programs.length && !loading && (
              <p className="text-sm text-slate-400">
                No training programmes created yet.
              </p>
            )}
          </div>
        </>
      )}

      {/* APPLICATION MANAGEMENT */}
      {view === "applications" && (
        <div className={panel}>
          <div className="mb-5">
            <h2 className="text-xl font-bold">
              Training applications
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Review applicants, check their information and update
              their application status.
            </p>
          </div>

          <div className="space-y-6">
            {applications.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-white/10 bg-[#07111f] p-5"
              >
                {/* Applicant header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-blue-300">
                      APPLICATION REFERENCE
                    </p>

                    <p className="mt-1 font-mono text-sm text-blue-200">
                      {item.application_number}
                    </p>

                    <h3 className="mt-3 text-lg font-bold">
                      {item.full_name}
                    </h3>

                    <a
                      href={`mailto:${item.email}`}
                      className="break-all text-sm text-blue-300 hover:underline"
                    >
                      {item.email}
                    </a>

                    <p className="mt-1 text-sm text-slate-400">
                      {item.country}
                      {item.city ? ` · ${item.city}` : ""}
                    </p>
                  </div>

                  <div className="w-full sm:w-auto">
                    <label className="mb-2 block text-xs text-slate-400">
                      Application status
                    </label>

                    <select
                      aria-label={`Application status for ${item.full_name}`}
                      className={`${field} w-full sm:min-w-44`}
                      value={item.status || "pending"}
                      onChange={(event) =>
                        void updateApplicationStatus(
                          item.id,
                          event.target.value
                        )
                      }
                    >
                      {APPLICATION_STATUSES.map((status) => (
                        <option
                          key={status.value}
                          value={status.value}
                        >
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Applicant information */}
                <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-slate-500">Programme</p>
                    <p className="mt-1 font-medium">
                      {programTitle(item.programme_id)}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Phone</p>
                    <p className="mt-1">{item.phone}</p>
                  </div>

                  <div>
                    <p className="text-slate-500">WhatsApp</p>
                    <p className="mt-1">
                      {item.whatsapp || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Education</p>
                    <p className="mt-1">
                      {item.education_level}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Occupation</p>
                    <p className="mt-1">
                      {item.current_occupation || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Experience level</p>
                    <p className="mt-1">
                      {item.experience_level}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Weekly availability</p>
                    <p className="mt-1">
                      {item.weekly_availability}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Preferred schedule</p>
                    <p className="mt-1">
                      {item.preferred_schedule}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Interview preference</p>
                    <p className="mt-1">
                      {item.interview_preference}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500">Timezone</p>
                    <p className="mt-1">
                      {item.timezone || "Not provided"}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-slate-500">
                      Portfolio / LinkedIn
                    </p>

                    {item.portfolio_url ? (
                      <a
                        className="mt-1 inline-block break-all text-blue-300 underline"
                        href={item.portfolio_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.portfolio_url}
                      </a>
                    ) : (
                      <p className="mt-1">Not provided</p>
                    )}
                  </div>
                </div>

                {/* Written answers */}
                <div className="mt-5 space-y-4 rounded-xl bg-[#101e31] p-4 text-sm">
                  <div>
                    <h4 className="font-semibold text-white">
                      Previous experience
                    </h4>

                    <p className="mt-2 whitespace-pre-wrap text-slate-300">
                      {item.previous_experience || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-white">
                      Learning goals
                    </h4>

                    <p className="mt-2 whitespace-pre-wrap text-slate-300">
                      {item.learning_goals || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-white">
                      Motivation
                    </h4>

                    <p className="mt-2 whitespace-pre-wrap text-slate-300">
                      {item.motivation || "Not provided"}
                    </p>
                  </div>
                </div>

                {/* Additional answers */}
                {item.answers &&
                  Object.keys(item.answers).length > 0 && (
                    <details className="mt-4 rounded-xl border border-white/10 p-4">
                      <summary className="cursor-pointer text-sm font-semibold text-blue-300">
                        View additional application answers
                      </summary>

                      <div className="mt-4 space-y-3">
                        {Object.entries(item.answers).map(
                          ([question, answer]) => (
                            <div key={question}>
                              <p className="text-xs font-semibold text-slate-400">
                                {question}
                              </p>

                              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-200">
                                {typeof answer === "string"
                                  ? answer
                                  : JSON.stringify(answer)}
                              </p>
                            </div>
                          )
                        )}
                      </div>
                    </details>
                  )}

                <p className="mt-4 text-xs text-slate-500">
                  Submitted:{" "}
                  {item.created_at
                    ? formatDate(item.created_at)
                    : "Date unavailable"}
                </p>

                {/* Contact actions */}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => contactEmail(item)}
                    className={primary}
                  >
                    Email applicant ↗
                  </button>

                  <button
                    type="button"
                    onClick={() => contactWhatsApp(item)}
                    className={secondary}
                  >
                    WhatsApp applicant ↗
                  </button>
                </div>
              </article>
            ))}
          </div>

          {!applications.length && !loading && (
            <p className="text-sm text-slate-400">
              No training applications received yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
