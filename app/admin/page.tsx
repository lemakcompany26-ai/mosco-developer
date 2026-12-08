
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../../lib/supabase-browser";

type Tab =
  | "overview"
  | "enquiries"
  | "projects"
  | "testimonials"
  | "reviews";

type Enquiry = {
  id: string;
  client_name: string;
  email: string;
  whatsapp: string | null;
  project_title: string;
  project_type: string | null;
  project_description: string;
  delivery_date: string | null;
  budget: string | null;
  status: string;
  created_at: string;
};

type Project = {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  image_url: string | null;
  project_url: string | null;
  github_url: string | null;
  status: string;
  published: boolean;
  created_at: string;
};

type Testimonial = {
  id: string;
  client_name: string;
  location: string;
  video_url: string;
  thumbnail_url: string | null;
  description: string | null;
  published: boolean;
};

type Review = {
  id: string;
  client_name: string;
  location: string;
  rating: number;
  photo_url: string | null;
  approved: boolean;
  created_at: string;
};

const ADMIN_EMAIL = "developer.mosco.dev@gmail.com";

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [checking, setChecking] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [adminId, setAdminId] = useState("");

  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [sendingLink, setSendingLink] = useState(false);
  const [linkSent, setLinkSent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const [project, setProject] = useState({
    title: "",
    category: "",
    description: "",
    project_url: "",
    github_url: "",
    status: "in_progress",
  });

  const [projectPhoto, setProjectPhoto] = useState<File | null>(null);

  const [clientName, setClientName] = useState("");
  const [clientLocation, setClientLocation] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const verifyAdmin = useCallback(async () => {
    setChecking(true);
    setError("");

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session?.user) {
      setAdminId("");
      setUserEmail("");
      setChecking(false);
      return;
    }

    const normalizedEmail = session.user.email?.toLowerCase() || "";

    if (normalizedEmail !== ADMIN_EMAIL.toLowerCase()) {
      await supabase.auth.signOut();
      setError(
        "This email is not authorized to access the admin dashboard."
      );
      setAdminId("");
      setUserEmail("");
      setChecking(false);
      return;
    }

    setAdminId(session.user.id);
    setUserEmail(normalizedEmail);
    setChecking(false);
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!adminId) return;

    setLoading(true);
    setError("");

    const [e, p, t, r] = await Promise.all([
      supabase
        .from("project_enquiries")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("portfolio_projects")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("video_testimonials")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("client_reviews")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    const failed = [e, p, t, r].find((result) => result.error);

    if (failed?.error) {
      setError(failed.error.message);
    } else {
      setEnquiries((e.data || []) as Enquiry[]);
      setProjects((p.data || []) as Project[]);
      setTestimonials((t.data || []) as Testimonial[]);
      setReviews((r.data || []) as Review[]);
    }

    setLoading(false);
  }, [adminId]);

  useEffect(() => {
    verifyAdmin();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      verifyAdmin();
    });

    return () => subscription.unsubscribe();
  }, [verifyAdmin]);

  useEffect(() => {
    if (adminId) {
      loadDashboard();
    }
  }, [adminId, loadDashboard]);

  async function requestMagicLink(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLinkSent(false);

    if (email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      setError(
        "Only the authorized MOSCO Developer email can sign in."
      );
      return;
    }

    setSendingLink(true);

    const { error: authError } = await supabase.auth.signInWithOtp({
      email: ADMIN_EMAIL,
      options: {
        emailRedirectTo: `${window.location.origin}/admin`,
        shouldCreateUser: false,
      },
    });

    setSendingLink(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    setLinkSent(true);
    setNotice(
      "Secure sign-in link sent. Open the email and click the link."
    );
  }

  async function logout() {
    await supabase.auth.signOut();
    setAdminId("");
    setUserEmail("");
    setTab("overview");
  }

  async function updateEnquiry(id: string, status: string) {
    const { error: updateError } = await supabase
      .from("project_enquiries")
      .update({ status })
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice("Project request status updated.");
    await loadDashboard();
  }

  function emailReply(item: Enquiry) {
    const subject = encodeURIComponent(
      `Re: ${item.project_title} — MOSCO Developer`
    );

    const body = encodeURIComponent(
      `Hello ${item.client_name},\n\nThank you for submitting your project request to MOSCO Developer.\n\nI have reviewed your request and would like to discuss the next steps with you.\n\nRegards,\nMOSCO Developer`
    );

    window.location.href =
      `mailto:${item.email}?subject=${subject}&body=${body}`;
  }

  function whatsappReply(item: Enquiry) {
    const clientNumber = (item.whatsapp || "").replace(/\D/g, "");

    if (!clientNumber) {
      setError("This client did not provide a WhatsApp number.");
      return;
    }

    const message = encodeURIComponent(
      `Hello ${item.client_name}, this is MOSCO Developer. I received your project request for "${item.project_title}". I would like to discuss the requirements and next steps with you.`
    );

    window.open(
      `https://wa.me/${clientNumber}?text=${message}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function addProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!projectPhoto) {
      setError("Please choose a project photo.");
      return;
    }

    if (!projectPhoto.type.startsWith("image/")) {
      setError("Choose a valid image file.");
      return;
    }

    if (projectPhoto.size > 5 * 1024 * 1024) {
      setError("Project photos must be 5 MB or smaller.");
      return;
    }

    if (!adminId) {
      setError("Your administrator session has expired.");
      return;
    }

    setLoading(true);

    const extension =
      projectPhoto.name.split(".").pop()?.toLowerCase() || "jpg";

    const storagePath = `${adminId}/${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("client-photos")
      .upload(storagePath, projectPhoto, {
        contentType: projectPhoto.type,
        upsert: false,
      });

    if (uploadError) {
      setLoading(false);
      setError(`Photo upload failed: ${uploadError.message}`);
      return;
    }

    const { data: photoData } = supabase.storage
      .from("client-photos")
      .getPublicUrl(storagePath);

    const { error: insertError } = await supabase
      .from("portfolio_projects")
      .insert({
        title: project.title.trim(),
        category: project.category.trim() || null,
        description: project.description.trim() || null,
        image_url: photoData.publicUrl,
        project_url: project.project_url.trim() || null,
        github_url: project.github_url.trim() || null,
        status: project.status,
        published: false,
      });

    if (insertError) {
      await supabase.storage
        .from("client-photos")
        .remove([storagePath]);

      setLoading(false);
      setError(`Project could not be saved: ${insertError.message}`);
      return;
    }

    setProject({
      title: "",
      category: "",
      description: "",
      project_url: "",
      github_url: "",
      status: "in_progress",
    });

    setProjectPhoto(null);
    setNotice("Project and photo uploaded. Publish it when ready.");
    setLoading(false);

    await loadDashboard();
  }

  async function toggleProject(item: Project) {
    const { error: updateError } = await supabase
      .from("portfolio_projects")
      .update({ published: !item.published })
      .eq("id", item.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice(item.published ? "Project hidden." : "Project published.");
    await loadDashboard();
  }

  async function deleteProject(item: Project) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;

    const { error: deleteError } = await supabase
      .from("portfolio_projects")
      .delete()
      .eq("id", item.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setNotice("Project deleted.");
    await loadDashboard();
  }

  async function uploadTestimonial(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!videoFile) {
      setError("Choose a video file.");
      return;
    }

    if (!videoFile.type.startsWith("video/")) {
      setError("Choose a valid video file.");
      return;
    }

    if (videoFile.size > 100 * 1024 * 1024) {
      setError("The video must be 100 MB or smaller.");
      return;
    }

    if (!adminId) {
      setError("Your administrator session has expired.");
      return;
    }

    setLoading(true);

    const extension =
      videoFile.name.split(".").pop()?.toLowerCase() || "mp4";

    const storagePath = `${adminId}/${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("client-testimonials")
      .upload(storagePath, videoFile, {
        contentType: videoFile.type,
        upsert: false,
      });

    if (uploadError) {
      setLoading(false);
      setError(uploadError.message);
      return;
    }

    const { data: publicData } = supabase.storage
      .from("client-testimonials")
      .getPublicUrl(storagePath);

    const { error: insertError } = await supabase
      .from("video_testimonials")
      .insert({
        client_name: clientName.trim(),
        location: clientLocation.trim(),
        video_url: publicData.publicUrl,
        published: false,
      });

    if (insertError) {
      await supabase.storage
        .from("client-testimonials")
        .remove([storagePath]);

      setLoading(false);
      setError(insertError.message);
      return;
    }

    setClientName("");
    setClientLocation("");
    setVideoFile(null);
    setNotice("Video uploaded. Publish it when ready.");
    setLoading(false);

    await loadDashboard();
  }

  async function toggleTestimonial(item: Testimonial) {
    const { error: updateError } = await supabase
      .from("video_testimonials")
      .update({ published: !item.published })
      .eq("id", item.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice(
      item.published
        ? "Testimonial hidden."
        : "Testimonial published."
    );

    await loadDashboard();
  }

  async function deleteTestimonial(item: Testimonial) {
    if (!window.confirm("Delete this video testimonial?")) return;

    const { error: deleteError } = await supabase
      .from("video_testimonials")
      .delete()
      .eq("id", item.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setNotice("Testimonial deleted.");
    await loadDashboard();
  }

  async function toggleReview(item: Review) {
    const { error: updateError } = await supabase
      .from("client_reviews")
      .update({ approved: !item.approved })
      .eq("id", item.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice(
      item.approved
        ? "Review hidden from the public website."
        : "Review published successfully."
    );

    await loadDashboard();
  }

  async function deleteReview(id: string) {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    const { error: deleteError } = await supabase
      .from("client_reviews")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setNotice("Client review deleted.");
    await loadDashboard();
  }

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

  if (checking) {
    return (
      <main className="grid min-h-[70vh] place-items-center bg-[#07111f] px-6 text-slate-300">
        Checking administrator access...
      </main>
    );
  }

  if (!adminId) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#07111f] px-5 py-12 text-white">
        <form
          onSubmit={requestMagicLink}
          className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#101e31] p-7 md:p-10"
        >
          <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-blue-600 text-3xl font-bold">
            M
          </div>

          <p className="font-mono text-xs tracking-[.25em] text-blue-400">
            MOSCO DEVELOPER / SECURE ACCESS
          </p>

          <h1 className="mt-3 text-3xl font-bold">
            Admin Dashboard
          </h1>

          <p className="mt-3 leading-7 text-slate-400">
            Request a secure sign-in link. Open the email link to
            access your administrator workspace.
          </p>

          <label className="mb-2 mt-7 block text-sm text-slate-300">
            Administrator email
          </label>

          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={field}
          />

          <button
            type="submit"
            disabled={sendingLink}
            className={`${primary} mt-5 w-full`}
          >
            {sendingLink
              ? "Sending secure link..."
              : "Email me a sign-in link →"}
          </button>

          {linkSent && (
            <p className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
              Sign-in link sent. Check your inbox and spam folder.
            </p>
          )}

          {notice && (
            <p className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
              {notice}
            </p>
          )}

          {error && (
            <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </p>
          )}

          <a href="/" className="mt-7 block text-sm text-blue-300">
            ← Back to website
          </a>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] text-white md:flex">
      <aside className="w-full border-b border-white/10 bg-[#0b192a] p-5 md:min-h-screen md:w-72 md:border-b-0 md:border-r">
        <a href="/" className="flex items-center gap-3 text-xl font-bold">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-600 text-2xl">
            M
          </span>

          <span>
            MOSCO<span className="text-blue-400">DEV.</span>
          </span>
        </a>

        <p className="mb-4 mt-8 font-mono text-xs tracking-[.25em] text-slate-500">
          WORKSPACE
        </p>

        <nav className="grid grid-cols-2 gap-2 md:grid-cols-1">
          {(
            [
              ["overview", "Overview"],
              ["enquiries", "Project enquiries"],
              ["projects", "Portfolio projects"],
              ["testimonials", "Video testimonials"],
              ["reviews", "Client reviews"],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`rounded-xl px-4 py-3 text-left text-sm ${
                tab === key
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-white/5"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-7 border-t border-white/10 pt-5 md:mt-12">
          <p className="break-all text-xs text-slate-400">
            {userEmail}
          </p>

          <button
            onClick={logout}
            className={`${danger} mt-4 w-full`}
          >
            Sign out
          </button>

          <a href="/" className="mt-5 block text-sm text-blue-300">
            View website ↗
          </a>
        </div>
      </aside>

      <section className="min-w-0 flex-1 p-5 md:p-10">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[.25em] text-blue-400">
              MOSCO DEVELOPER / CONTROL CENTER
            </p>

            <h1 className="mt-2 text-3xl font-bold md:text-4xl">
              {tab === "overview" && "Dashboard overview"}
              {tab === "enquiries" && "Project enquiries"}
              {tab === "projects" && "Portfolio manager"}
              {tab === "testimonials" && "Video testimonials"}
              {tab === "reviews" && "Client reviews"}
            </h1>
          </div>

          <button onClick={loadDashboard} className={secondary}>
            ↻ Refresh
          </button>
        </header>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
            {notice}
          </div>
        )}

        {loading && (
          <p className="mb-5 text-sm text-slate-400">
            Loading...
          </p>
        )}

        {tab === "overview" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Project requests", enquiries.length],
                [
                  "New requests",
                  enquiries.filter(
                    (item) =>
                      item.status === "pending" ||
                      item.status === "new"
                  ).length,
                ],
                ["Portfolio projects", projects.length],
                ["Video testimonials", testimonials.length],
              ].map(([label, value]) => (
                <div className={panel} key={label}>
                  <p className="text-sm text-slate-400">{label}</p>
                  <p className="mt-3 text-4xl font-bold">{value}</p>
                </div>
              ))}
            </div>

            <div className={`${panel} mt-6`}>
              <h2 className="text-xl font-bold">
                Latest project requests
              </h2>

              {enquiries.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap justify-between gap-3 border-b border-white/10 py-4 last:border-0"
                >
                  <div>
                    <p className="font-semibold">
                      {item.client_name}
                    </p>
                    <p className="text-sm text-slate-400">
                      {item.project_title} · {item.email}
                    </p>
                  </div>

                  <span className="text-sm text-blue-300">
                    {item.status}
                  </span>
                </div>
              ))}

              {enquiries.length === 0 && (
                <p className="mt-4 text-slate-400">
                  No requests received yet.
                </p>
              )}
            </div>
          </>
        )}

        {tab === "enquiries" && (
          <div className={panel}>
            <h2 className="mb-5 text-xl font-bold">
              Client project requests
            </h2>

            {enquiries.map((item) => (
              <article
                key={item.id}
                className="mb-5 rounded-xl border border-white/10 bg-[#07111f] p-5 last:mb-0"
              >
                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold">
                      {item.project_title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      {item.client_name} · {item.email}
                    </p>
                  </div>

                  <select
                    value={item.status}
                    onChange={(event) =>
                      updateEnquiry(item.id, event.target.value)
                    }
                    className={`${field} w-auto`}
                  >
                    <option value="pending">Pending</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="accepted">Accepted</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                  <p>
                    Category: {item.project_type || "Not specified"}
                  </p>
                  <p>
                    WhatsApp: {item.whatsapp || "Not provided"}
                  </p>
                  <p>
                    Delivery: {item.delivery_date || "Not specified"}
                  </p>
                  <p>
                    Budget: {item.budget || "Not specified"}
                  </p>
                  <p className="sm:col-span-2">
                    Received:{" "}
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>

                <div className="mt-4 rounded-xl bg-[#101e31] p-4">
                  <p className="mb-2 text-xs uppercase tracking-wider text-slate-500">
                    Project explanation
                  </p>

                  <p className="whitespace-pre-wrap leading-7 text-slate-200">
                    {item.project_description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    onClick={() => emailReply(item)}
                    className={primary}
                  >
                    Reply by email ↗
                  </button>

                  <button
                    onClick={() => whatsappReply(item)}
                    className={secondary}
                  >
                    Reply on WhatsApp ↗
                  </button>
                </div>
              </article>
            ))}

            {enquiries.length === 0 && (
              <p className="text-slate-400">
                No project enquiries yet.
              </p>
            )}
          </div>
        )}

        {tab === "projects" && (
          <>
            <form
              onSubmit={addProject}
              className={`${panel} mb-6 space-y-4`}
            >
              <h2 className="text-xl font-bold">
                Add a portfolio project
              </h2>

              <input
                required
                maxLength={150}
                placeholder="Project title"
                value={project.title}
                onChange={(event) =>
                  setProject({
                    ...project,
                    title: event.target.value,
                  })
                }
                className={field}
              />

              <input
                placeholder="Category"
                value={project.category}
                onChange={(event) =>
                  setProject({
                    ...project,
                    category: event.target.value,
                  })
                }
                className={field}
              />

              <textarea
                rows={4}
                placeholder="Project description"
                value={project.description}
                onChange={(event) =>
                  setProject({
                    ...project,
                    description: event.target.value,
                  })
                }
                className={field}
              />

              <input
                type="url"
                placeholder="Live project URL (optional)"
                value={project.project_url}
                onChange={(event) =>
                  setProject({
                    ...project,
                    project_url: event.target.value,
                  })
                }
                className={field}
              />

              <input
                type="url"
                placeholder="GitHub repository URL (optional)"
                value={project.github_url}
                onChange={(event) =>
                  setProject({
                    ...project,
                    github_url: event.target.value,
                  })
                }
                className={field}
              />

              <select
                value={project.status}
                onChange={(event) =>
                  setProject({
                    ...project,
                    status: event.target.value,
                  })
                }
                className={field}
              >
                <option value="in_progress">In development</option>
                <option value="completed">Completed</option>
                <option value="live">Live</option>
                <option value="project_kickoff">Project kickoff</option>
              </select>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Project cover photo (maximum 5 MB)
                </label>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) =>
                    setProjectPhoto(
                      event.target.files?.[0] || null
                    )
                  }
                  className="block w-full text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-3 file:font-semibold file:text-white"
                  required
                />

                {projectPhoto && (
                  <p className="mt-2 text-xs text-slate-400">
                    Selected: {projectPhoto.name}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className={primary}
              >
                {loading
                  ? "Uploading project..."
                  : "Upload project and photo"}
              </button>

              <p className="text-xs leading-5 text-slate-500">
                New projects are saved as unpublished. Publish them
                below when you are ready for visitors to see them.
              </p>
            </form>

            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">
                Saved projects
              </h2>

              {projects.map((item) => (
                <div
                  key={item.id}
                  className="mb-5 flex flex-col gap-4 border-b border-white/10 pb-5 last:mb-0 last:border-0 last:pb-0 sm:flex-row"
                >
                  {item.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="h-32 w-full rounded-xl object-cover sm:w-44"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{item.title}</h3>

                    <p className="mt-1 text-sm text-slate-400">
                      {item.category || "Uncategorized"} · {item.status}
                    </p>

                    <p className="mt-2 text-sm text-slate-300">
                      {item.description}
                    </p>

                    <p className="mt-2 text-xs text-blue-300">
                      {item.published
                        ? "Published on website"
                        : "Hidden from website"}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        onClick={() => toggleProject(item)}
                        className={secondary}
                      >
                        {item.published
                          ? "Hide project"
                          : "Publish project"}
                      </button>

                      <button
                        onClick={() => deleteProject(item)}
                        className={danger}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {projects.length === 0 && (
                <p className="text-slate-400">
                  No portfolio projects added yet.
                </p>
              )}
            </div>
          </>
        )}

        {tab === "testimonials" && (
          <>
            <form
              onSubmit={uploadTestimonial}
              className={`${panel} mb-6 space-y-4`}
            >
              <h2 className="text-xl font-bold">
                Upload client video testimonial
              </h2>

              <input
                required
                placeholder="Client name"
                value={clientName}
                onChange={(event) =>
                  setClientName(event.target.value)
                }
                className={field}
              />

              <input
                required
                placeholder="Client location"
                value={clientLocation}
                onChange={(event) =>
                  setClientLocation(event.target.value)
                }
                className={field}
              />

              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                required
                onChange={(event) =>
                  setVideoFile(event.target.files?.[0] || null)
                }
                className="block w-full text-sm text-slate-300"
              />

              <button
                type="submit"
                disabled={loading}
                className={primary}
              >
                {loading ? "Uploading video..." : "Upload video"}
              </button>
            </form>

            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">
                Saved testimonials
              </h2>

              {testimonials.map((item) => (
                <div
                  key={item.id}
                  className="mb-6 border-b border-white/10 pb-6"
                >
                  <video
                    src={item.video_url}
                    controls
                    preload="metadata"
                    className="mb-3 max-h-72 w-full rounded-xl bg-black"
                  />

                  <p className="font-semibold">
                    {item.client_name}
                  </p>

                  <p className="text-sm text-slate-400">
                    {item.location}
                  </p>

                  <p className="mt-1 text-xs text-blue-300">
                    {item.published ? "Published" : "Hidden"}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleTestimonial(item)}
                      className={secondary}
                    >
                      {item.published ? "Hide" : "Publish"}
                    </button>

                    <button
                      onClick={() => deleteTestimonial(item)}
                      className={danger}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {testimonials.length === 0 && (
                <p className="text-slate-400">
                  No testimonials uploaded yet.
                </p>
              )}
            </div>
          </>
        )}

        {tab === "reviews" && (
          <div className={panel}>
            <h2 className="mb-5 text-xl font-bold">
              Manage client reviews
            </h2>

            {reviews.map((item) => (
              <div
                key={item.id}
                className="mb-5 flex flex-col gap-4 border-b border-white/10 pb-5 last:border-0"
              >
                <div className="flex items-center gap-4">
                  {item.photo_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.photo_url}
                      alt={item.client_name}
                      className="h-16 w-16 rounded-full object-cover"
                    />
                  )}

                  <div>
                    <strong>{item.client_name}</strong>

                    <p className="text-sm text-slate-400">
                      {item.location}
                    </p>

                    <span className="text-yellow-400">
                      {"★".repeat(
                        Math.min(5, Math.max(0, item.rating))
                      )}
                      {"☆".repeat(
                        5 - Math.min(5, Math.max(0, item.rating))
                      )}
                    </span>

                    <p className="mt-1 text-xs text-blue-300">
                      {item.approved
                        ? "Published on website"
                        : "Awaiting publication"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    className={secondary}
                    onClick={() => toggleReview(item)}
                  >
                    {item.approved ? "Hide review" : "Publish review"}
                  </button>

                  <button
                    className={danger}
                    onClick={() => deleteReview(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {reviews.length === 0 && (
              <p className="text-slate-400">
                No client reviews submitted yet.
              </p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
