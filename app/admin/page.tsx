
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../../lib/supabase-browser";

type Tab =
  | "overview"
  | "enquiries"
  | "projects"
  | "testimonials"
  | "reviews"
  | "news"
  | "services";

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

type NewsItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  thumbnail_url: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
};

type Service = {
  id: string;
  title: string;
  slug: string;
  category: "Developer Services" | "Development Work";
  description: string;
  features: string[];
  price_type: "fixed" | "starting_at" | "quote";
  price_usd: number | null;
  price_label: string | null;
  delivery_time: string | null;
  active: boolean;
  sort_order: number;
};

const ADMIN_EMAIL = "developer.mosco.dev@gmail.com";

const emptyNews = {
  title: "",
  excerpt: "",
  content: "",
};

const emptyService = {
  title: "",
  category: "Development Work" as
    | "Developer Services"
    | "Development Work",
  description: "",
  features: "",
  price_type: "quote" as "fixed" | "starting_at" | "quote",
  price_usd: "",
  price_label: "",
  delivery_time: "",
  sort_order: "0",
};

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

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
  const [news, setNews] = useState<NewsItem[]>([]);
  const [services, setServices] = useState<Service[]>([]);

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

  const [newsForm, setNewsForm] = useState(emptyNews);
  const [newsPhoto, setNewsPhoto] = useState<File | null>(null);
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);

  const [serviceForm, setServiceForm] = useState(emptyService);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(
    null
  );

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
      setError("This email is not authorized to access the admin dashboard.");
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

    const [e, p, t, r, n, s] = await Promise.all([
      supabase.from("project_enquiries").select("*").order("created_at", { ascending: false }),
      supabase.from("portfolio_projects").select("*").order("created_at", { ascending: false }),
      supabase.from("video_testimonials").select("*").order("created_at", { ascending: false }),
      supabase.from("client_reviews").select("*").order("created_at", { ascending: false }),
      supabase.from("site_news").select("*").order("created_at", { ascending: false }),
      supabase.from("developer_services").select("*").order("sort_order", { ascending: true }),
    ]);

    const failed = [e, p, t, r, n, s].find((result) => result.error);

    if (failed?.error) {
      setError(failed.error.message);
    } else {
      setEnquiries((e.data || []) as Enquiry[]);
      setProjects((p.data || []) as Project[]);
      setTestimonials((t.data || []) as Testimonial[]);
      setReviews((r.data || []) as Review[]);
      setNews((n.data || []) as NewsItem[]);
      setServices((s.data || []) as Service[]);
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
    if (adminId) loadDashboard();
  }, [adminId, loadDashboard]);

  async function requestMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLinkSent(false);

    if (email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      setError("Only the authorized MOSCO Developer email can sign in.");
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
    setNotice("Secure sign-in link sent. Check your email.");
  }

  async function logout() {
    await supabase.auth.signOut();
    setAdminId("");
    setUserEmail("");
    setTab("overview");
  }

  async function updateEnquiry(id: string, status: string) {
    const { error } = await supabase
      .from("project_enquiries")
      .update({ status })
      .eq("id", id);

    if (error) return setError(error.message);

    setNotice("Project request status updated.");
    loadDashboard();
  }

  function emailReply(item: Enquiry) {
    const subject = encodeURIComponent(`Re: ${item.project_title} — MOSCO Developer`);
    const body = encodeURIComponent(
      `Hello ${item.client_name},\n\nThank you for submitting your project request to MOSCO Developer.\n\nI have reviewed your request and would like to discuss the next steps with you.\n\nRegards,\nMOSCO Developer`
    );
    window.location.href = `mailto:${item.email}?subject=${subject}&body=${body}`;
  }

  function whatsappReply(item: Enquiry) {
    const number = (item.whatsapp || "").replace(/\D/g, "");
    if (!number) return setError("This client did not provide a WhatsApp number.");

    const message = encodeURIComponent(
      `Hello ${item.client_name}, this is MOSCO Developer. I received your project request for "${item.project_title}". I would like to discuss the requirements and next steps with you.`
    );

    window.open(`https://wa.me/${number}?text=${message}`, "_blank", "noopener,noreferrer");
  }

  async function addProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!projectPhoto) return setError("Please choose a project photo.");
    if (!projectPhoto.type.startsWith("image/")) return setError("Choose a valid image.");
    if (projectPhoto.size > 5 * 1024 * 1024) return setError("Project photos must be 5 MB or smaller.");
    if (!adminId) return setError("Your administrator session has expired.");

    setLoading(true);
    const extension = projectPhoto.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${adminId}/${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("client-photos")
      .upload(path, projectPhoto, { contentType: projectPhoto.type });

    if (uploadError) {
      setLoading(false);
      return setError(`Photo upload failed: ${uploadError.message}`);
    }

    const { data } = supabase.storage.from("client-photos").getPublicUrl(path);

    const { error: insertError } = await supabase.from("portfolio_projects").insert({
      title: project.title.trim(),
      category: project.category.trim() || null,
      description: project.description.trim() || null,
      image_url: data.publicUrl,
      project_url: project.project_url.trim() || null,
      github_url: project.github_url.trim() || null,
      status: project.status,
      published: false,
    });

    if (insertError) {
      await supabase.storage.from("client-photos").remove([path]);
      setLoading(false);
      return setError(insertError.message);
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
    setNotice("Project uploaded. Publish it when ready.");
    setLoading(false);
    loadDashboard();
  }

  async function toggleProject(item: Project) {
    const { error } = await supabase
      .from("portfolio_projects")
      .update({ published: !item.published })
      .eq("id", item.id);

    if (error) return setError(error.message);
    setNotice(item.published ? "Project hidden." : "Project published.");
    loadDashboard();
  }

  async function deleteProject(item: Project) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;

    const { error } = await supabase
      .from("portfolio_projects")
      .delete()
      .eq("id", item.id);

    if (error) return setError(error.message);
    setNotice("Project deleted.");
    loadDashboard();
  }

  async function uploadTestimonial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!videoFile) return setError("Choose a video file.");
    if (!videoFile.type.startsWith("video/")) return setError("Choose a valid video.");
    if (videoFile.size > 100 * 1024 * 1024) return setError("Video must be 100 MB or smaller.");
    if (!adminId) return setError("Your administrator session has expired.");

    setLoading(true);
    const extension = videoFile.name.split(".").pop()?.toLowerCase() || "mp4";
    const path = `${adminId}/${Date.now()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("client-testimonials")
      .upload(path, videoFile, { contentType: videoFile.type });

    if (uploadError) {
      setLoading(false);
      return setError(uploadError.message);
    }

    const { data } = supabase.storage.from("client-testimonials").getPublicUrl(path);

    const { error: insertError } = await supabase.from("video_testimonials").insert({
      client_name: clientName.trim(),
      location: clientLocation.trim(),
      video_url: data.publicUrl,
      published: false,
    });

    if (insertError) {
      await supabase.storage.from("client-testimonials").remove([path]);
      setLoading(false);
      return setError(insertError.message);
    }

    setClientName("");
    setClientLocation("");
    setVideoFile(null);
    setNotice("Video uploaded. Publish it when ready.");
    setLoading(false);
    loadDashboard();
  }

  async function toggleTestimonial(item: Testimonial) {
    const { error } = await supabase
      .from("video_testimonials")
      .update({ published: !item.published })
      .eq("id", item.id);

    if (error) return setError(error.message);
    setNotice(item.published ? "Testimonial hidden." : "Testimonial published.");
    loadDashboard();
  }

  async function deleteTestimonial(item: Testimonial) {
    if (!window.confirm("Delete this video testimonial?")) return;

    const { error } = await supabase
      .from("video_testimonials")
      .delete()
      .eq("id", item.id);

    if (error) return setError(error.message);
    setNotice("Testimonial deleted.");
    loadDashboard();
  }

  async function toggleReview(item: Review) {
    const { error } = await supabase
      .from("client_reviews")
      .update({ approved: !item.approved })
      .eq("id", item.id);

    if (error) return setError(error.message);
    setNotice(item.approved ? "Review hidden." : "Review published.");
    loadDashboard();
  }

  async function deleteReview(id: string) {
    if (!window.confirm("Delete this client review?")) return;

    const { error } = await supabase.from("client_reviews").delete().eq("id", id);
    if (error) return setError(error.message);
    setNotice("Client review deleted.");
    loadDashboard();
  }

  function editNews(item: NewsItem) {
    setEditingNewsId(item.id);
    setNewsForm({
      title: item.title,
      excerpt: item.excerpt || "",
      content: item.content,
    });
    setNewsPhoto(null);
    setError("");
    setNotice("Editing selected news post.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetNewsForm() {
    setEditingNewsId(null);
    setNewsForm(emptyNews);
    setNewsPhoto(null);
  }

  async function saveNews(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!newsForm.title.trim() || !newsForm.content.trim()) {
      return setError("News title and full details are required.");
    }

    if (newsPhoto && !newsPhoto.type.startsWith("image/")) {
      return setError("Choose a valid image.");
    }
    if (newsPhoto && newsPhoto.size > 5 * 1024 * 1024) {
      return setError("News thumbnail must be 5 MB or smaller.");
    }

    setLoading(true);

    let thumbnailUrl: string | null = null;

    if (newsPhoto) {
      const extension = newsPhoto.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${adminId}/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("site-news")
        .upload(path, newsPhoto, { contentType: newsPhoto.type });

      if (uploadError) {
        setLoading(false);
        return setError(`Thumbnail upload failed: ${uploadError.message}`);
      }

      thumbnailUrl = supabase.storage.from("site-news").getPublicUrl(path).data.publicUrl;
    }

    const payload: Record<string, unknown> = {
      title: newsForm.title.trim(),
      slug: makeSlug(newsForm.title),
      excerpt: newsForm.excerpt.trim() || null,
      content: newsForm.content.trim(),
      updated_at: new Date().toISOString(),
    };

    if (thumbnailUrl) payload.thumbnail_url = thumbnailUrl;

    let result;

    if (editingNewsId) {
      result = await supabase
        .from("site_news")
        .update(payload)
        .eq("id", editingNewsId);
    } else {
      result = await supabase.from("site_news").insert(payload);
    }

    if (result.error) {
      setLoading(false);
      return setError(result.error.message);
    }

    resetNewsForm();
    setLoading(false);
    setNotice(editingNewsId ? "News post updated." : "News post saved as unpublished.");
    loadDashboard();
  }

  async function toggleNews(item: NewsItem) {
    const next = !item.published;

    const { error } = await supabase
      .from("site_news")
      .update({
        published: next,
        published_at: next ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (error) return setError(error.message);
    setNotice(next ? "News published on your website." : "News hidden from the website.");
    loadDashboard();
  }

  async function deleteNews(item: NewsItem) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;

    const { error } = await supabase.from("site_news").delete().eq("id", item.id);
    if (error) return setError(error.message);

    setNotice("News post deleted.");
    if (editingNewsId === item.id) resetNewsForm();
    loadDashboard();
  }

  function editService(item: Service) {
    setEditingServiceId(item.id);
    setServiceForm({
      title: item.title,
      category: item.category,
      description: item.description,
      features: (item.features || []).join("\n"),
      price_type: item.price_type,
      price_usd: item.price_usd == null ? "" : String(item.price_usd),
      price_label: item.price_label || "",
      delivery_time: item.delivery_time || "",
      sort_order: String(item.sort_order ?? 0),
    });
    setNotice("Editing selected service.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetServiceForm() {
    setEditingServiceId(null);
    setServiceForm(emptyService);
  }

  async function saveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!serviceForm.title.trim() || !serviceForm.description.trim()) {
      return setError("Service title and description are required.");
    }

    const price = serviceForm.price_usd.trim() === ""
      ? null
      : Number(serviceForm.price_usd);

    if (serviceForm.price_type !== "quote" && (price === null || !Number.isFinite(price) || price < 0)) {
      return setError("Enter a valid USD price for fixed or starting prices.");
    }

    const slug = makeSlug(serviceForm.title);
    const features = serviceForm.features
      .split("\n")
      .map((value) => value.trim())
      .filter(Boolean);

    const payload = {
      title: serviceForm.title.trim(),
      slug,
      category: serviceForm.category,
      description: serviceForm.description.trim(),
      features,
      price_type: serviceForm.price_type,
      price_usd: serviceForm.price_type === "quote" ? null : price,
      price_label: serviceForm.price_label.trim() || null,
      delivery_time: serviceForm.delivery_time.trim() || null,
      sort_order: Number(serviceForm.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };

    setLoading(true);

    let result;
    if (editingServiceId) {
      result = await supabase
        .from("developer_services")
        .update(payload)
        .eq("id", editingServiceId);
    } else {
      result = await supabase.from("developer_services").insert(payload);
    }

    setLoading(false);

    if (result.error) return setError(result.error.message);

    resetServiceForm();
    setNotice(editingServiceId ? "Service updated." : "Service added.");
    loadDashboard();
  }

  async function toggleService(item: Service) {
    const { error } = await supabase
      .from("developer_services")
      .update({ active: !item.active, updated_at: new Date().toISOString() })
      .eq("id", item.id);

    if (error) return setError(error.message);
    setNotice(item.active ? "Service hidden from the website." : "Service is now visible.");
    loadDashboard();
  }

  async function deleteService(item: Service) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;

    const { error } = await supabase
      .from("developer_services")
      .delete()
      .eq("id", item.id);

    if (error) return setError(error.message);
    setNotice("Service deleted.");
    if (editingServiceId === item.id) resetServiceForm();
    loadDashboard();
  }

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
        <form onSubmit={requestMagicLink} className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#101e31] p-7 md:p-10">
          <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-blue-600 text-3xl font-bold">M</div>
          <p className="font-mono text-xs tracking-[.25em] text-blue-400">MOSCO DEVELOPER / SECURE ACCESS</p>
          <h1 className="mt-3 text-3xl font-bold">Admin Dashboard</h1>
          <p className="mt-3 leading-7 text-slate-400">Request a secure sign-in link to access your administrator workspace.</p>
          <label className="mb-2 mt-7 block text-sm text-slate-300">Administrator email</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
          <button type="submit" disabled={sendingLink} className={`${primary} mt-5 w-full`}>
            {sendingLink ? "Sending secure link..." : "Email me a sign-in link →"}
          </button>
          {linkSent && <p className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">Sign-in link sent. Check your inbox and spam folder.</p>}
          {notice && <p className="mt-4 text-sm text-green-300">{notice}</p>}
          {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
          <a href="/" className="mt-7 block text-sm text-blue-300">← Back to website</a>
        </form>
      </main>
    );
  }

  const nav: [Tab, string][] = [
    ["overview", "Overview"],
    ["enquiries", "Project enquiries"],
    ["projects", "Portfolio projects"],
    ["testimonials", "Video testimonials"],
    ["reviews", "Client reviews"],
    ["news", "News & updates"],
    ["services", "Services & pricing"],
  ];

  const priceText = (item: Service) => {
    if (item.price_type === "quote") return item.price_label || "Custom quote";
    const amount = `$${Number(item.price_usd).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    return item.price_type === "starting_at" ? `From ${amount}` : amount;
  };

  return (
    <main className="min-h-screen bg-[#07111f] text-white md:flex">
      <aside className="w-full border-b border-white/10 bg-[#0b192a] p-5 md:min-h-screen md:w-72 md:border-b-0 md:border-r">
        <a href="/" className="flex items-center gap-3 text-xl font-bold">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-600 text-2xl">M</span>
          <span>MOSCO<span className="text-blue-400">DEV.</span></span>
        </a>

        <p className="mb-4 mt-8 font-mono text-xs tracking-[.25em] text-slate-500">WORKSPACE</p>

        <nav className="grid grid-cols-2 gap-2 md:grid-cols-1">
          {nav.map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} className={`rounded-xl px-4 py-3 text-left text-sm ${tab === key ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-white/5"}`}>
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-7 border-t border-white/10 pt-5 md:mt-12">
          <p className="break-all text-xs text-slate-400">{userEmail}</p>
          <button onClick={logout} className={`${danger} mt-4 w-full`}>Sign out</button>
          <a href="/" className="mt-5 block text-sm text-blue-300">View website ↗</a>
        </div>
      </aside>

      <section className="min-w-0 flex-1 p-5 md:p-10">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[.25em] text-blue-400">MOSCO DEVELOPER / CONTROL CENTER</p>
            <h1 className="mt-2 text-3xl font-bold md:text-4xl">{nav.find(([key]) => key === tab)?.[1]}</h1>
          </div>
          <button onClick={loadDashboard} className={secondary}>↻ Refresh</button>
        </header>

        {error && <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">{error}</div>}
        {notice && <div className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">{notice}</div>}
        {loading && <p className="mb-5 text-sm text-slate-400">Loading / saving...</p>}

        {tab === "overview" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Project requests", enquiries.length],
                ["New requests", enquiries.filter((x) => x.status === "pending" || x.status === "new").length],
                ["Portfolio projects", projects.length],
                ["Published news", news.filter((x) => x.published).length],
                ["Active services", services.filter((x) => x.active).length],
                ["Video testimonials", testimonials.length],
                ["Client reviews", reviews.length],
              ].map(([label, value]) => (
                <div className={panel} key={label}>
                  <p className="text-sm text-slate-400">{label}</p>
                  <p className="mt-3 text-4xl font-bold">{value}</p>
                </div>
              ))}
            </div>

            <div className={`${panel} mt-6`}>
              <h2 className="text-xl font-bold">Latest project requests</h2>
              {enquiries.slice(0, 5).map((item) => (
                <div key={item.id} className="flex flex-wrap justify-between gap-3 border-b border-white/10 py-4 last:border-0">
                  <div>
                    <p className="font-semibold">{item.client_name}</p>
                    <p className="text-sm text-slate-400">{item.project_title} · {item.email}</p>
                  </div>
                  <span className="text-sm text-blue-300">{item.status}</span>
                </div>
              ))}
              {enquiries.length === 0 && <p className="mt-4 text-slate-400">No requests received yet.</p>}
            </div>
          </>
        )}

        {tab === "enquiries" && (
          <div className={panel}>
            <h2 className="mb-5 text-xl font-bold">Client project requests</h2>
            {enquiries.map((item) => (
              <article key={item.id} className="mb-5 rounded-xl border border-white/10 bg-[#07111f] p-5 last:mb-0">
                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold">{item.project_title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{item.client_name} · {item.email}</p>
                  </div>
                  <select value={item.status} onChange={(e) => updateEnquiry(item.id, e.target.value)} className={`${field} w-auto`}>
                    {["pending", "reviewing", "accepted", "completed", "cancelled"].map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </div>
                <div className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                  <p>Category: {item.project_type || "Not specified"}</p>
                  <p>WhatsApp: {item.whatsapp || "Not provided"}</p>
                  <p>Delivery: {item.delivery_date || "Not specified"}</p>
                  <p>Budget: {item.budget || "Not specified"}</p>
                  <p className="sm:col-span-2">Received: {new Date(item.created_at).toLocaleString()}</p>
                </div>
                <div className="mt-4 rounded-xl bg-[#101e31] p-4">
                  <p className="mb-2 text-xs uppercase tracking-wider text-slate-500">Project explanation</p>
                  <p className="whitespace-pre-wrap leading-7 text-slate-200">{item.project_description}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button onClick={() => emailReply(item)} className={primary}>Reply by email ↗</button>
                  <button onClick={() => whatsappReply(item)} className={secondary}>Reply on WhatsApp ↗</button>
                </div>
              </article>
            ))}
            {enquiries.length === 0 && <p className="text-slate-400">No project enquiries yet.</p>}
          </div>
        )}

        {tab === "projects" && (
          <>
            <form onSubmit={addProject} className={`${panel} mb-6 space-y-4`}>
              <h2 className="text-xl font-bold">Add a portfolio project</h2>
              <input required maxLength={150} placeholder="Project title" value={project.title} onChange={(e) => setProject({ ...project, title: e.target.value })} className={field} />
              <input placeholder="Category" value={project.category} onChange={(e) => setProject({ ...project, category: e.target.value })} className={field} />
              <textarea rows={4} placeholder="Project description" value={project.description} onChange={(e) => setProject({ ...project, description: e.target.value })} className={field} />
              <input type="url" placeholder="Live project URL (optional)" value={project.project_url} onChange={(e) => setProject({ ...project, project_url: e.target.value })} className={field} />
              <input type="url" placeholder="GitHub repository URL (optional)" value={project.github_url} onChange={(e) => setProject({ ...project, github_url: e.target.value })} className={field} />
              <select value={project.status} onChange={(e) => setProject({ ...project, status: e.target.value })} className={field}>
                <option value="in_progress">In development</option>
                <option value="completed">Completed</option>
                <option value="live">Live</option>
                <option value="project_kickoff">Project kickoff</option>
              </select>
              <label className="block text-sm text-slate-300">Project cover photo (maximum 5 MB)</label>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setProjectPhoto(e.target.files?.[0] || null)} className="block w-full text-sm text-slate-300" required />
              <button type="submit" disabled={loading} className={primary}>Upload project and photo</button>
              <p className="text-xs text-slate-500">New projects are saved as unpublished.</p>
            </form>

            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">Saved projects</h2>
              {projects.map((item) => (
                <div key={item.id} className="mb-5 flex flex-col gap-4 border-b border-white/10 pb-5 last:mb-0 last:border-0 sm:flex-row">
                  {item.image_url && <img src={item.image_url} alt={item.title} className="h-32 w-full rounded-xl object-cover sm:w-44" />}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{item.category || "Uncategorized"} · {item.status}</p>
                    <p className="mt-2 text-sm text-slate-300">{item.description}</p>
                    <p className="mt-2 text-xs text-blue-300">{item.published ? "Published" : "Hidden"}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button onClick={() => toggleProject(item)} className={secondary}>{item.published ? "Hide project" : "Publish project"}</button>
                      <button onClick={() => deleteProject(item)} className={danger}>Delete</button>
                    </div>
                  </div>
                </div>
              ))}
              {projects.length === 0 && <p className="text-slate-400">No portfolio projects added yet.</p>}
            </div>
          </>
        )}

        {tab === "testimonials" && (
          <>
            <form onSubmit={uploadTestimonial} className={`${panel} mb-6 space-y-4`}>
              <h2 className="text-xl font-bold">Upload client video testimonial</h2>
              <input required placeholder="Client name" value={clientName} onChange={(e) => setClientName(e.target.value)} className={field} />
              <input required placeholder="Client location" value={clientLocation} onChange={(e) => setClientLocation(e.target.value)} className={field} />
              <input type="file" accept="video/mp4,video/webm,video/quicktime" required onChange={(e) => setVideoFile(e.target.files?.[0] || null)} className="block w-full text-sm text-slate-300" />
              <button type="submit" disabled={loading} className={primary}>Upload video</button>
            </form>
            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">Saved testimonials</h2>
              {testimonials.map((item) => (
                <div key={item.id} className="mb-6 border-b border-white/10 pb-6">
                  <video src={item.video_url} controls preload="metadata" className="mb-3 max-h-72 w-full rounded-xl bg-black" />
                  <p className="font-semibold">{item.client_name}</p>
                  <p className="text-sm text-slate-400">{item.location}</p>
                  <p className="mt-1 text-xs text-blue-300">{item.published ? "Published" : "Hidden"}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => toggleTestimonial(item)} className={secondary}>{item.published ? "Hide" : "Publish"}</button>
                    <button onClick={() => deleteTestimonial(item)} className={danger}>Delete</button>
                  </div>
                </div>
              ))}
              {testimonials.length === 0 && <p className="text-slate-400">No testimonials uploaded yet.</p>}
            </div>
          </>
        )}

        {tab === "reviews" && (
          <div className={panel}>
            <h2 className="mb-5 text-xl font-bold">Manage client reviews</h2>
            {reviews.map((item) => (
              <div key={item.id} className="mb-5 flex flex-col gap-4 border-b border-white/10 pb-5 last:border-0">
                <div className="flex items-center gap-4">
                  {item.photo_url && <img src={item.photo_url} alt={item.client_name} className="h-16 w-16 rounded-full object-cover" />}
                  <div>
                    <strong>{item.client_name}</strong>
                    <p className="text-sm text-slate-400">{item.location}</p>
                    <span className="text-yellow-400">{"★".repeat(Math.min(5, Math.max(0, item.rating)))}{"☆".repeat(5 - Math.min(5, Math.max(0, item.rating)))}</span>
                    <p className="mt-1 text-xs text-blue-300">{item.approved ? "Published" : "Awaiting publication"}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button className={secondary} onClick={() => toggleReview(item)}>{item.approved ? "Hide review" : "Publish review"}</button>
                  <button className={danger} onClick={() => deleteReview(item.id)}>Delete</button>
                </div>
              </div>
            ))}
            {reviews.length === 0 && <p className="text-slate-400">No client reviews submitted yet.</p>}
          </div>
        )}

        {tab === "news" && (
          <>
            <form onSubmit={saveNews} className={`${panel} mb-6 space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold">{editingNewsId ? "Edit news post" : "Create news / latest update"}</h2>
                {editingNewsId && <button type="button" onClick={resetNewsForm} className={secondary}>Cancel editing</button>}
              </div>
              <input required maxLength={180} placeholder="News title — e.g. December Season 50% Off" value={newsForm.title} onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })} className={field} />
              <textarea rows={2} maxLength={300} placeholder="Short summary for homepage and news cards" value={newsForm.excerpt} onChange={(e) => setNewsForm({ ...newsForm, excerpt: e.target.value })} className={field} />
              <textarea required rows={9} placeholder="Full announcement details..." value={newsForm.content} onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })} className={field} />
              <label className="block text-sm text-slate-300">Thumbnail image (JPG, PNG or WebP — maximum 5 MB)</label>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setNewsPhoto(e.target.files?.[0] || null)} className="block w-full text-sm text-slate-300" />
              <button type="submit" disabled={loading} className={primary}>{loading ? "Saving..." : editingNewsId ? "Save news changes" : "Save news post"}</button>
              <p className="text-xs leading-5 text-slate-500">Posts are saved as unpublished. Use Publish below when you want the announcement visible on the website.</p>
            </form>

            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">News library</h2>
              {news.map((item) => (
                <article key={item.id} className="mb-5 flex flex-col gap-4 border-b border-white/10 pb-5 last:mb-0 last:border-0 sm:flex-row">
                  {item.thumbnail_url && <img src={item.thumbnail_url} alt={item.title} className="h-32 w-full rounded-xl object-cover sm:w-44" />}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{item.excerpt}</p>
                    <p className="mt-2 text-xs text-blue-300">{item.published ? "Published" : "Unpublished"} · /news/{item.slug}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button onClick={() => editNews(item)} className={secondary}>Edit</button>
                      <button onClick={() => toggleNews(item)} className={secondary}>{item.published ? "Hide" : "Publish"}</button>
                      <button onClick={() => deleteNews(item)} className={danger}>Delete</button>
                    </div>
                  </div>
                </article>
              ))}
              {news.length === 0 && <p className="text-slate-400">No news posts yet.</p>}
            </div>
          </>
        )}

        {tab === "services" && (
          <>
            <form onSubmit={saveService} className={`${panel} mb-6 space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold">{editingServiceId ? "Edit service and price" : "Add a service"}</h2>
                {editingServiceId && <button type="button" onClick={resetServiceForm} className={secondary}>Cancel editing</button>}
              </div>

              <input required maxLength={140} placeholder="Service name" value={serviceForm.title} onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })} className={field} />

              <select value={serviceForm.category} onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value as Service["category"] })} className={field}>
                <option value="Developer Services">Developer Services</option>
                <option value="Development Work">Development Work</option>
              </select>

              <textarea required rows={4} placeholder="Explain what this service includes" value={serviceForm.description} onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })} className={field} />

              <textarea rows={4} placeholder={"One feature per line\nResponsive design\nPayment integration"} value={serviceForm.features} onChange={(e) => setServiceForm({ ...serviceForm, features: e.target.value })} className={field} />

              <label className="block text-sm text-slate-300">Pricing type</label>
              <select value={serviceForm.price_type} onChange={(e) => setServiceForm({ ...serviceForm, price_type: e.target.value as Service["price_type"] })} className={field}>
                <option value="quote">Custom quote — contact for price</option>
                <option value="fixed">Fixed price — exact amount</option>
                <option value="starting_at">Starting price — from this amount</option>
              </select>

              {serviceForm.price_type !== "quote" && (
                <input type="number" min="0" step="0.01" required placeholder="Price in USD (e.g. 250)" value={serviceForm.price_usd} onChange={(e) => setServiceForm({ ...serviceForm, price_usd: e.target.value })} className={field} />
              )}

              <input placeholder="Optional price label (e.g. Contact for a tailored package)" value={serviceForm.price_label} onChange={(e) => setServiceForm({ ...serviceForm, price_label: e.target.value })} className={field} />
              <input placeholder="Estimated delivery time (optional)" value={serviceForm.delivery_time} onChange={(e) => setServiceForm({ ...serviceForm, delivery_time: e.target.value })} className={field} />
              <input type="number" placeholder="Display order (0, 1, 2...)" value={serviceForm.sort_order} onChange={(e) => setServiceForm({ ...serviceForm, sort_order: e.target.value })} className={field} />

              <button type="submit" disabled={loading} className={primary}>{loading ? "Saving..." : editingServiceId ? "Save service changes" : "Add service"}</button>
            </form>

            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">Services and live prices</h2>
              {services.map((item) => (
                <article key={item.id} className="mb-5 border-b border-white/10 pb-5 last:mb-0 last:border-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-blue-300">{item.category}</p>
                      <h3 className="mt-1 text-lg font-bold">{item.title}</h3>
                      <p className="mt-2 text-sm text-slate-300">{item.description}</p>
                      <p className="mt-3 text-xl font-bold text-blue-300">{priceText(item)} <span className="text-xs font-normal text-slate-400">USD</span></p>
                      {item.delivery_time && <p className="mt-1 text-xs text-slate-400">Delivery: {item.delivery_time}</p>}
                      <p className="mt-2 text-xs text-slate-400">{item.active ? "Visible on website" : "Hidden from website"}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={() => editService(item)} className={secondary}>Edit service / price</button>
                    <button onClick={() => toggleService(item)} className={secondary}>{item.active ? "Hide" : "Show"}</button>
                    <button onClick={() => deleteService(item)} className={danger}>Delete</button>
                  </div>
                </article>
              ))}
              {services.length === 0 && <p className="text-slate-400">No services created yet.</p>}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
