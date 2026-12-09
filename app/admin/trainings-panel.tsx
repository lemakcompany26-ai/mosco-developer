"use client";

import { useEffect, useState } from "react";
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
  sort_order: "0"
};

const panel =
  "rounded-2xl border border-white/10 bg-[#101e31] p-5 md:p-7";
const field =
  "w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-blue-500";
const primary =
  "rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-50";
const secondary =
  "rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-200 hover:border-blue-400";
const danger =
  "rounded-xl border border-red-500/30 px-4 py-2 text-sm text-red-300 hover:bg-red-500/10";

function slugify(value: string) {
  return value.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

export default function TrainingsPanel() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [form, setForm] = useState(EMPTY_PROGRAM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [view, setView] = useState<"programs" | "applications">("applications");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    const [programResult, applicationResult] = await Promise.all([
      supabase.from("training_programs")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase.from("training_applications")
        .select("*")
        .order("created_at", { ascending: false })
    ]);

    if (programResult.error || applicationResult.error) {
      setError(
        programResult.error?.message ||
        applicationResult.error?.message ||
        "Unable to load training data."
      );
    } else {
      setPrograms((programResult.data || []) as Program[]);
      setApplications((applicationResult.data || []) as Application[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function editProgram(item: Program) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      short_description: item.short_description || "",
      description: item.description || "",
      duration: item.duration || "",
      level: item.level || "Beginner",
      learning_format: item.learning_format || "Online",
      prerequisites: item.prerequisites || "",
      syllabus: (item.syllabus || []).join("\n"),
      sort_order: String(item.sort_order ?? 0)
    });
    setView("programs");
    setError("");
    setNotice("Editing selected training programme.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_PROGRAM);
  }

  async function saveProgram(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!form.title.trim() || !form.short_description.trim() ||
        !form.description.trim() || !form.duration.trim()) {
      setError("Complete the programme title, descriptions and duration.");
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
      syllabus: form.syllabus.split("\n").map(v => v.trim()).filter(Boolean),
      sort_order: Number(form.sort_order) || 0,
      updated_at: new Date().toISOString()
    };

    setSaving(true);

    const result = editingId
      ? await supabase.from("training_programs")
          .update(payload).eq("id", editingId)
      : await supabase.from("training_programs")
          .insert({ ...payload, active: false });

    setSaving(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }

    resetForm();
    setNotice(editingId
      ? "Training programme updated."
      : "Programme created as inactive. Activate it when ready.");
    await loadData();
  }

  async function toggleProgram(item: Program) {
    setError("");
    setNotice("");

    const { error } = await supabase.from("training_programs")
      .update({
        active: !item.active,
        updated_at: new Date().toISOString()
      })
      .eq("id", item.id);

    if (error) {
      setError(error.message);
      return;
    }

    setNotice(item.active ? "Programme deactivated." : "Programme activated.");
    await loadData();
  }

  async function deleteProgram(item: Program) {
    if (!window.confirm(`Delete "${item.title}"? Applications already submitted may refer to this programme.`)) return;

    const { error } = await supabase.from("training_programs")
      .delete().eq("id", item.id);

    if (error) {
      setError(error.message);
      return;
    }

    if (editingId === item.id) resetForm();
    setNotice("Training programme deleted.");
    await loadData();
  }

  async function updateApplicationStatus(id: string, status: string) {
    setError("");
    setNotice("");

    const { error } = await supabase.from("training_applications")
      .update({ status })
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setNotice("Application status updated.");
    await loadData();
  }

  function programTitle(id: string) {
    return programs.find(p => p.id === id)?.title || "Programme no longer available";
  }

  function contactEmail(item: Application) {
    const subject = encodeURIComponent("Your MOSCO Developer training application");
    const body = encodeURIComponent(
      `Hello ${item.full_name},\n\nThank you for applying to MOSCO Developer Academy. We are contacting you regarding your training application (${item.application_number}).\n\nRegards,\nMOSCO Developer`
    );
    window.location.href = `mailto:${item.email}?subject=${subject}&body=${body}`;
  }

  function contactWhatsApp(item: Application) {
    const number = (item.whatsapp || item.phone || "").replace(/\D/g, "");
    if (!number) {
      setError("No WhatsApp or phone number was provided.");
      return;
    }
    const message = encodeURIComponent(
      `Hello ${item.full_name}, this is MOSCO Developer Academy. We are contacting you about your training application ${item.application_number}.`
    );
    window.open(`https://wa.me/${number}?text=${message}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={panel}>
          <p className="text-sm text-slate-400">Total programmes</p>
          <p className="mt-2 text-3xl font-bold">{programs.length}</p>
        </div>
        <div className={panel}>
          <p className="text-sm text-slate-400">Active programmes</p>
          <p className="mt-2 text-3xl font-bold text-green-300">
            {programs.filter(p => p.active).length}
          </p>
        </div>
        <div className={panel}>
          <p className="text-sm text-slate-400">Applications received</p>
          <p className="mt-2 text-3xl font-bold">{applications.length}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setView("applications")}
          className={view === "applications" ? primary : secondary}>
          Training applications ({applications.length})
        </button>
        <button type="button" onClick={() => setView("programs")}
          className={view === "programs" ? primary : secondary}>
          Manage programmes ({programs.length})
        </button>
        <button type="button" onClick={loadData} className={secondary}>
          ↻ Refresh
        </button>
      </div>

      {error && <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>}
      {notice && <p className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">{notice}</p>}
      {loading && <p className="text-sm text-slate-400">Loading training data...</p>}

      {view === "programs" && (
        <>
          <form onSubmit={saveProgram} className={`${panel} space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">
                {editingId ? "Edit training programme" : "Create training programme"}
              </h2>
              {editingId && <button type="button" onClick={resetForm} className={secondary}>Cancel editing</button>}
            </div>

            <input className={field} required maxLength={160} placeholder="Programme title"
              value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <textarea className={field} required rows={2} placeholder="Short description for programme cards"
              value={form.short_description} onChange={e => setForm({ ...form, short_description: e.target.value })} />
            <textarea className={field} required rows={5} placeholder="Full programme description"
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <input className={field} required placeholder="Duration — e.g. 12 weeks"
              value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <select className={field} value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}>
                <option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>All levels</option>
              </select>
              <select className={field} value={form.learning_format} onChange={e => setForm({ ...form, learning_format: e.target.value })}>
                <option>Online</option><option>In-person</option><option>Hybrid</option><option>Self-paced</option>
              </select>
            </div>
            <textarea className={field} rows={2} placeholder="Prerequisites (optional)"
              value={form.prerequisites} onChange={e => setForm({ ...form, prerequisites: e.target.value })} />
            <textarea className={field} rows={6} placeholder={"Syllabus — one topic per line\nIntroduction\nPractical projects\nFinal assessment"}
              value={form.syllabus} onChange={e => setForm({ ...form, syllabus: e.target.value })} />
            <input className={field} type="number" placeholder="Display order"
              value={form.sort_order} onChange={e => setForm({ ...form, sort_order: e.target.value })} />
            <button disabled={saving} className={primary} type="submit">
              {saving ? "Saving..." : editingId ? "Save programme changes" : "Create programme"}
            </button>
            <p className="text-xs text-slate-500">New programmes are created inactive. Activate them below when they are ready to appear on the training page.</p>
          </form>

          <div className={panel}>
            <h2 className="mb-5 text-xl font-bold">All training programmes</h2>
            {programs.map(item => (
              <article key={item.id} className="mb-5 border-b border-white/10 pb-5 last:mb-0 last:border-0">
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{item.duration} · {item.level} · {item.learning_format}</p>
                    <p className="mt-2 text-sm text-slate-300">{item.short_description}</p>
                    <p className={`mt-2 text-xs ${item.active ? "text-green-300" : "text-yellow-300"}`}>
                      {item.active ? "Active — visible on training page" : "Inactive — hidden from training page"}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" onClick={() => editProgram(item)} className={secondary}>Edit</button>
                  <button type="button" onClick={() => toggleProgram(item)} className={secondary}>{item.active ? "Deactivate" : "Activate"}</button>
                  <button type="button" onClick={() => deleteProgram(item)} className={danger}>Delete</button>
                </div>
              </article>
            ))}
            {!programs.length && <p className="text-slate-400">No training programmes created yet.</p>}
          </div>
        </>
      )}

      {view === "applications" && (
        <div className={panel}>
          <h2 className="mb-5 text-xl font-bold">Training applications</h2>
          {applications.map(item => (
            <article key={item.id} className="mb-6 rounded-xl border border-white/10 bg-[#07111f] p-5 last:mb-0">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-blue-300">REFERENCE: {item.application_number}</p>
                  <h3 className="mt-2 text-lg font-bold">{item.full_name}</h3>
                  <p className="break-all text-sm text-slate-400">{item.email}</p>
                  <p className="mt-1 text-sm text-slate-400">{item.country}{item.city ? ` · ${item.city}` : ""}</p>
                </div>
                <select aria-label={`Application status for ${item.full_name}`}
                  className={`${field} w-auto min-w-40`}
                  value={item.status || "pending"}
                  onChange={e => updateApplicationStatus(item.id, e.target.value)}>
                  <option value="pending">Pending</option>
                  <option value="reviewing">Reviewing</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                  <option value="waitlisted">Waitlisted</option>
                </select>
              </div>

              <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                <p><span className="text-slate-500">Programme:</span> {programTitle(item.programme_id)}</p>
                <p><span className="text-slate-500">Phone:</span> {item.phone}</p>
                <p><span className="text-slate-500">WhatsApp:</span> {item.whatsapp || "Not provided"}</p>
                <p><span className="text-slate-500">Education:</span> {item.education_level}</p>
                <p><span className="text-slate-500">Occupation:</span> {item.current_occupation || "Not provided"}</p>
                <p><span className="text-slate-500">Experience:</span> {item.experience_level}</p>
                <p><span className="text-slate-500">Availability:</span> {item.weekly_availability}</p>
                <p><span className="text-slate-500">Schedule:</span> {item.preferred_schedule}</p>
                <p><span className="text-slate-500">Interview:</span> {item.interview_preference}</p>
                <p><span className="text-slate-500">Timezone:</span> {item.timezone || "Not provided"}</p>
                <p className="sm:col-span-2"><span className="text-slate-500">Portfolio / LinkedIn:</span>{" "}
                  {item.portfolio_url ? <a className="text-blue-300 underline" href={item.portfolio_url} target="_blank" rel="noreferrer">{item.portfolio_url}</a> : "Not provided"}
                </p>
              </div>

              <div className="mt-4 space-y-3 rounded-xl bg-[#101e31] p-4 text-sm">
                <div><strong>Previous experience</strong><p className="mt-1 whitespace-pre-wrap text-slate-300">{item.previous_experience || "Not provided"}</p></div>
                <div><strong>Learning goals</strong><p className="mt-1 whitespace-pre-wrap text-slate-300">{item.learning_goals}</p></div>
                <div><strong>Motivation</strong><p className="mt-1 whitespace-pre-wrap text-slate-300">{item.motivation}</p></div>
              </div>

              <p className="mt-4 text-xs text-slate-500">Submitted: {item.created_at ? formatDate(item.created_at) : "Date unavailable"}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => contactEmail(item)} className={primary}>Email applicant ↗</button>
                <button type="button" onClick={() => contactWhatsApp(item)} className={secondary}>WhatsApp applicant ↗</button>
              </div>
            </article>
          ))}
          {!applications.length && <p className="text-slate-400">No training applications received yet.</p>}
        </div>
      )}
    </div>
  );
}
