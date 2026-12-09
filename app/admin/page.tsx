
"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../../lib/supabase-browser";
import TrainingsPanel from "./trainings-panel";

type Tab =
  | "overview"
  | "appointments"
  | "enquiries"
  | "projects"
  | "testimonials"
  | "reviews"
  | "news"
  | "services"
  | "trainings";

type Appointment = {
  id: string;
  full_name: string;
  email: string;
  whatsapp: string | null;
  meeting_type: "consultation" | "video_call" | "chat" | string;
  date: string;
  time: string;
  timezone: string;
  subject: string | null;
  message: string | null;
  status: "pending" | "confirmed" | "completed" | "cancelled" | string;
  created_at: string;
};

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
  created_at?: string;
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
  features: string[] | null;
  price_type: "fixed" | "starting_at" | "quote";
  price_usd: number | null;
  price_label: string | null;
  delivery_time: string | null;
  active: boolean;
  sort_order: number;
};

const ADMIN_EMAIL = "developer.mosco.dev@gmail.com";

const EMPTY_NEWS = {
  title: "",
  excerpt: "",
  content: "",
};

const EMPTY_SERVICE = {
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

const EMPTY_PROJECT = {
  title: "",
  category: "",
  description: "",
  project_url: "",
  github_url: "",
  status: "in_progress",
};

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString();
}

function meetingTypeLabel(value: string) {
  const labels: Record<string, string> = {
    consultation: "Consultation",
    video_call: "Video call",
    chat: "Chat",
  };

  return labels[value] || value.replaceAll("_", " ");
}

function statusLabel(value: string) {
  return value.replaceAll("_", " ");
}

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("overview");

  const [checking, setChecking] = useState(true);
  const [adminId, setAdminId] = useState("");
  const [userEmail, setUserEmail] = useState("");

  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [sendingLink, setSendingLink] = useState(false);
  const [linkSent, setLinkSent] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  const [project, setProject] = useState(EMPTY_PROJECT);
  const [projectPhoto, setProjectPhoto] = useState<File | null>(null);

  const [clientName, setClientName] = useState("");
  const [clientLocation, setClientLocation] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const [newsForm, setNewsForm] = useState(EMPTY_NEWS);
  const [newsPhoto, setNewsPhoto] = useState<File | null>(null);
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);

  const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);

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

  const clearMessages = () => {
    setError("");
    setNotice("");
  };

  // --------------------------------------------------
  // AUTHENTICATION
  // --------------------------------------------------

  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const { data, error: sessionError } =
        await supabase.auth.getSession();

      if (!mounted) return;

      if (sessionError || !data.session?.user) {
        setAdminId("");
        setUserEmail("");
        setChecking(false);
        return;
      }

      const currentUser = data.session.user;
      const normalizedEmail = currentUser.email?.toLowerCase() || "";

      if (normalizedEmail !== ADMIN_EMAIL.toLowerCase()) {
        await supabase.auth.signOut();

        if (!mounted) return;

        setAdminId("");
        setUserEmail("");
        setError(
          "This email is not authorized to access the admin dashboard."
        );
        setChecking(false);
        return;
      }

      setAdminId(currentUser.id);
      setUserEmail(normalizedEmail);
      setChecking(false);
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      const normalizedEmail =
        session?.user.email?.toLowerCase() || "";

      if (
        session?.user &&
        normalizedEmail === ADMIN_EMAIL.toLowerCase()
      ) {
        setAdminId(session.user.id);
        setUserEmail(normalizedEmail);
      } else {
        setAdminId("");
        setUserEmail("");
      }

      setChecking(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function requestMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();
    setLinkSent(false);

    if (email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      setError("Only the authorized MOSCO Developer email can sign in.");
      return;
    }

    setSendingLink(true);

    try {
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: ADMIN_EMAIL,
        options: {
          emailRedirectTo: `${window.location.origin}/admin`,
          shouldCreateUser: false,
        },
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      setLinkSent(true);
      setNotice(
        "Secure sign-in link sent. Check your email inbox and spam folder."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to send sign-in link."
      );
    } finally {
      setSendingLink(false);
    }
  }

  async function logout() {
    clearMessages();

    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      setError(signOutError.message);
      return;
    }

    setAdminId("");
    setUserEmail("");
    setTab("overview");
  }

  // --------------------------------------------------
  // LOAD DASHBOARD DATA
  // --------------------------------------------------

  const loadDashboard = useCallback(async () => {
    if (!adminId) return;

    setLoading(true);
    setError("");

    try {
      const [
        a,
        e,
        p,
        t,
        r,
        n,
        s,
      ] = await Promise.all([
        supabase
          .from("meeting_bookings")
          .select("*")
          .order("created_at", { ascending: false }),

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

        supabase
          .from("site_news")
          .select("*")
          .order("created_at", { ascending: false }),

        supabase
          .from("developer_services")
          .select("*")
          .order("sort_order", { ascending: true }),
      ]);

      const firstError = [
        a.error,
        e.error,
        p.error,
        t.error,
        r.error,
        n.error,
        s.error,
      ].find(Boolean);

      if (firstError) {
        setError(firstError.message);
        return;
      }

      setAppointments((a.data || []) as Appointment[]);
      setEnquiries((e.data || []) as Enquiry[]);
      setProjects((p.data || []) as Project[]);
      setTestimonials((t.data || []) as Testimonial[]);
      setReviews((r.data || []) as Review[]);
      setNews((n.data || []) as NewsItem[]);
      setServices((s.data || []) as Service[]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, [adminId]);

  useEffect(() => {
    if (adminId) {
      loadDashboard();
    }
  }, [adminId, loadDashboard]);

  // --------------------------------------------------
  // APPOINTMENTS / ABOUT PAGE BOOKINGS
  // --------------------------------------------------

  async function updateAppointmentStatus(
    id: string,
    status: string
  ) {
    clearMessages();

    const { error: updateError } = await supabase
      .from("meeting_bookings")
      .update({ status })
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice(`Appointment marked as ${statusLabel(status)}.`);
    await loadDashboard();
  }

  function appointmentEmail(item: Appointment) {
    const subject = encodeURIComponent(
      `Re: ${item.subject || meetingTypeLabel(item.meeting_type)} — MOSCO Developer`
    );

    const body = encodeURIComponent(
      `Hello ${item.full_name},\n\nThank you for booking a ${meetingTypeLabel(item.meeting_type).toLowerCase()} with MOSCO Developer.\n\nYour requested appointment is:\nDate: ${item.date}\nTime: ${item.time}\nTimezone: ${item.timezone}\n\nI will be in touch regarding your booking.\n\nRegards,\nMOSCO Developer`
    );

    window.location.href =
      `mailto:${item.email}?subject=${subject}&body=${body}`;
  }

  function appointmentWhatsApp(item: Appointment) {
    const number = (item.whatsapp || "").replace(/\D/g, "");

    if (!number) {
      setError("This client did not provide a WhatsApp number.");
      return;
    }

    const message = encodeURIComponent(
      `Hello ${item.full_name}, this is MOSCO Developer. I received your ${meetingTypeLabel(item.meeting_type).toLowerCase()} booking request for ${item.date} at ${item.time} (${item.timezone}). I would like to discuss your appointment.`
    );

    window.open(
      `https://wa.me/${number}?text=${message}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  async function rescheduleAppointment(item: Appointment) {
    clearMessages();

    const nextDate = window.prompt(
      "Enter the new appointment date (YYYY-MM-DD):",
      item.date
    );

    if (nextDate === null) return;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(nextDate.trim())) {
      setError("Enter the date in YYYY-MM-DD format.");
      return;
    }

    const nextTime = window.prompt(
      "Enter the new appointment time:",
      item.time
    );

    if (nextTime === null) return;

    if (!nextTime.trim()) {
      setError("Appointment time cannot be empty.");
      return;
    }

    const nextTimezone = window.prompt(
      "Enter the appointment timezone:",
      item.timezone
    );

    if (nextTimezone === null) return;

    if (!nextTimezone.trim()) {
      setError("Appointment timezone cannot be empty.");
      return;
    }

    const { error: updateError } = await supabase
      .from("meeting_bookings")
      .update({
        date: nextDate.trim(),
        time: nextTime.trim(),
        timezone: nextTimezone.trim(),
      })
      .eq("id", item.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice("Appointment rescheduled successfully.");
    await loadDashboard();
  }

  // --------------------------------------------------
  // PROJECT ENQUIRIES
  // --------------------------------------------------

  async function updateEnquiry(id: string, status: string) {
    clearMessages();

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
    const number = (item.whatsapp || "").replace(/\D/g, "");

    if (!number) {
      setError("This client did not provide a WhatsApp number.");
      return;
    }

    const message = encodeURIComponent(
      `Hello ${item.client_name}, this is MOSCO Developer. I received your project request for "${item.project_title}". I would like to discuss the requirements and next steps with you.`
    );

    window.open(
      `https://wa.me/${number}?text=${message}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  // --------------------------------------------------
  // PORTFOLIO PROJECTS
  // --------------------------------------------------

  async function addProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!project.title.trim()) {
      setError("Enter a project title.");
      return;
    }

    if (!projectPhoto) {
      setError("Please choose a project photo.");
      return;
    }

    if (!projectPhoto.type.startsWith("image/")) {
      setError("Choose a valid image.");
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

    try {
      const extension =
        projectPhoto.name.split(".").pop()?.toLowerCase() || "jpg";

      const path = `${adminId}/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("client-photos")
        .upload(path, projectPhoto, {
          contentType: projectPhoto.type,
        });

      if (uploadError) {
        setError(`Photo upload failed: ${uploadError.message}`);
        return;
      }

      const { data: photoData } = supabase.storage
        .from("client-photos")
        .getPublicUrl(path);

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
        await supabase.storage.from("client-photos").remove([path]);
        setError(insertError.message);
        return;
      }

      setProject(EMPTY_PROJECT);
      setProjectPhoto(null);
      setNotice("Project uploaded. Publish it when ready.");
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to upload project."
      );
    } finally {
      setLoading(false);
    }
  }

  async function toggleProject(item: Project) {
    clearMessages();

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

    clearMessages();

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

  // --------------------------------------------------
  // VIDEO TESTIMONIALS
  // --------------------------------------------------

  async function uploadTestimonial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!clientName.trim() || !clientLocation.trim()) {
      setError("Enter the client's name and location.");
      return;
    }

    if (!videoFile) {
      setError("Choose a video file.");
      return;
    }

    if (!videoFile.type.startsWith("video/")) {
      setError("Choose a valid video.");
      return;
    }

    if (videoFile.size > 100 * 1024 * 1024) {
      setError("Video must be 100 MB or smaller.");
      return;
    }

    if (!adminId) {
      setError("Your administrator session has expired.");
      return;
    }

    setLoading(true);

    try {
      const extension =
        videoFile.name.split(".").pop()?.toLowerCase() || "mp4";

      const path = `${adminId}/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("client-testimonials")
        .upload(path, videoFile, {
          contentType: videoFile.type,
        });

      if (uploadError) {
        setError(`Video upload failed: ${uploadError.message}`);
        return;
      }

      const { data: videoData } = supabase.storage
        .from("client-testimonials")
        .getPublicUrl(path);

      const { error: insertError } = await supabase
        .from("video_testimonials")
        .insert({
          client_name: clientName.trim(),
          location: clientLocation.trim(),
          video_url: videoData.publicUrl,
          published: false,
        });

      if (insertError) {
        await supabase.storage
          .from("client-testimonials")
          .remove([path]);

        setError(insertError.message);
        return;
      }

      setClientName("");
      setClientLocation("");
      setVideoFile(null);

      setNotice("Video uploaded. Publish it when ready.");
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to upload testimonial."
      );
    } finally {
      setLoading(false);
    }
  }

  async function toggleTestimonial(item: Testimonial) {
    clearMessages();

    const { error: updateError } = await supabase
      .from("video_testimonials")
      .update({ published: !item.published })
      .eq("id", item.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice(
      item.published ? "Testimonial hidden." : "Testimonial published."
    );

    await loadDashboard();
  }

  async function deleteTestimonial(item: Testimonial) {
    if (!window.confirm("Delete this video testimonial?")) return;

    clearMessages();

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

  // --------------------------------------------------
  // CLIENT REVIEWS
  // --------------------------------------------------

  async function toggleReview(item: Review) {
    clearMessages();

    const { error: updateError } = await supabase
      .from("client_reviews")
      .update({ approved: !item.approved })
      .eq("id", item.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice(item.approved ? "Review hidden." : "Review published.");
    await loadDashboard();
  }

  async function deleteReview(id: string) {
    if (!window.confirm("Delete this client review?")) return;

    clearMessages();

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

  // --------------------------------------------------
  // NEWS AND UPDATES
  // --------------------------------------------------

  function editNews(item: NewsItem) {
    setEditingNewsId(item.id);

    setNewsForm({
      title: item.title,
      excerpt: item.excerpt || "",
      content: item.content,
    });

    setNewsPhoto(null);
    clearMessages();
    setNotice("Editing selected news post.");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetNewsForm() {
    setEditingNewsId(null);
    setNewsForm(EMPTY_NEWS);
    setNewsPhoto(null);
  }

  async function saveNews(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!newsForm.title.trim() || !newsForm.content.trim()) {
      setError("News title and full details are required.");
      return;
    }

    if (makeSlug(newsForm.title).length === 0) {
      setError("Enter a title containing letters or numbers.");
      return;
    }

    if (newsPhoto && !newsPhoto.type.startsWith("image/")) {
      setError("Choose a valid thumbnail image.");
      return;
    }

    if (newsPhoto && newsPhoto.size > 5 * 1024 * 1024) {
      setError("News thumbnail must be 5 MB or smaller.");
      return;
    }

    if (!adminId) {
      setError("Your administrator session has expired.");
      return;
    }

    setLoading(true);

    try {
      let thumbnailUrl: string | null = null;

      if (newsPhoto) {
        const extension =
          newsPhoto.name.split(".").pop()?.toLowerCase() || "jpg";

        const path = `${adminId}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("site-news")
          .upload(path, newsPhoto, {
            contentType: newsPhoto.type,
          });

        if (uploadError) {
          setError(`Thumbnail upload failed: ${uploadError.message}`);
          return;
        }

        thumbnailUrl = supabase.storage
          .from("site-news")
          .getPublicUrl(path).data.publicUrl;
      }

      const payload: Record<string, unknown> = {
        title: newsForm.title.trim(),
        slug: makeSlug(newsForm.title),
        excerpt: newsForm.excerpt.trim() || null,
        content: newsForm.content.trim(),
        updated_at: new Date().toISOString(),
      };

      if (thumbnailUrl) {
        payload.thumbnail_url = thumbnailUrl;
      }

      const currentEditingId = editingNewsId;

      const result = currentEditingId
        ? await supabase
            .from("site_news")
            .update(payload)
            .eq("id", currentEditingId)
        : await supabase
            .from("site_news")
            .insert({
              ...payload,
              published: false,
            });

      if (result.error) {
        setError(result.error.message);
        return;
      }

      resetNewsForm();

      setNotice(
        currentEditingId
          ? "News post updated."
          : "News post saved as unpublished."
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save news post."
      );
    } finally {
      setLoading(false);
    }
  }

  async function toggleNews(item: NewsItem) {
    clearMessages();

    const next = !item.published;

    const { error: updateError } = await supabase
      .from("site_news")
      .update({
        published: next,
        published_at: next ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice(
      next
        ? "News published on your website."
        : "News hidden from the website."
    );

    await loadDashboard();
  }

  async function deleteNews(item: NewsItem) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;

    clearMessages();

    const { error: deleteError } = await supabase
      .from("site_news")
      .delete()
      .eq("id", item.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    if (editingNewsId === item.id) {
      resetNewsForm();
    }

    setNotice("News post deleted.");
    await loadDashboard();
  }

  // --------------------------------------------------
  // SERVICES AND PRICING
  // --------------------------------------------------

  function editService(item: Service) {
    setEditingServiceId(item.id);

    setServiceForm({
      title: item.title,
      category: item.category,
      description: item.description,
      features: Array.isArray(item.features)
        ? item.features.join("\n")
        : "",
      price_type: item.price_type,
      price_usd:
        item.price_usd == null ? "" : String(item.price_usd),
      price_label: item.price_label || "",
      delivery_time: item.delivery_time || "",
      sort_order: String(item.sort_order ?? 0),
    });

    clearMessages();
    setNotice("Editing selected service.");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetServiceForm() {
    setEditingServiceId(null);
    setServiceForm(EMPTY_SERVICE);
  }

  async function saveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!serviceForm.title.trim() || !serviceForm.description.trim()) {
      setError("Service title and description are required.");
      return;
    }

    const price =
      serviceForm.price_usd.trim() === ""
        ? null
        : Number(serviceForm.price_usd);

    if (
      serviceForm.price_type !== "quote" &&
      (price === null || !Number.isFinite(price) || price < 0)
    ) {
      setError("Enter a valid USD price for fixed or starting prices.");
      return;
    }

    const slug = makeSlug(serviceForm.title);

    if (!slug) {
      setError("Enter a service title containing letters or numbers.");
      return;
    }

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
      price_usd:
        serviceForm.price_type === "quote" ? null : price,
      price_label: serviceForm.price_label.trim() || null,
      delivery_time: serviceForm.delivery_time.trim() || null,
      sort_order: Number(serviceForm.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };

    setLoading(true);

    try {
      const currentEditingId = editingServiceId;

      const result = currentEditingId
        ? await supabase
            .from("developer_services")
            .update(payload)
            .eq("id", currentEditingId)
        : await supabase
            .from("developer_services")
            .insert(payload);

      if (result.error) {
        setError(result.error.message);
        return;
      }

      resetServiceForm();

      setNotice(
        currentEditingId ? "Service updated." : "Service added."
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save service."
      );
    } finally {
      setLoading(false);
    }
  }

  async function toggleService(item: Service) {
    clearMessages();

    const { error: updateError } = await supabase
      .from("developer_services")
      .update({
        active: !item.active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice(
      item.active
        ? "Service hidden from the website."
        : "Service is now visible."
    );

    await loadDashboard();
  }

  async function deleteService(item: Service) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;

    clearMessages();

    const { error: deleteError } = await supabase
      .from("developer_services")
      .delete()
      .eq("id", item.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    if (editingServiceId === item.id) {
      resetServiceForm();
    }

    setNotice("Service deleted.");
    await loadDashboard();
  }

  function priceText(item: Service) {
    if (item.price_type === "quote") {
      return item.price_label || "Custom quote";
    }

    const amount = `$${Number(item.price_usd || 0).toLocaleString(
      "en-US",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    )}`;

    return item.price_type === "starting_at"
      ? `From ${amount}`
      : amount;
  }
{/* TRAININGS / ACADEMY */}

{tab === "trainings" && <TrainingsPanel />}
  
  // --------------------------------------------------
  // LOGIN SCREEN
  // --------------------------------------------------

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
            Request a secure sign-in link to access your administrator workspace.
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
            <p className="mt-4 text-sm text-green-300">{notice}</p>
          )}

          {error && (
            <p className="mt-4 text-sm text-red-300">{error}</p>
          )}

          <a href="/" className="mt-7 block text-sm text-blue-300">
            ← Back to website
          </a>
        </form>
      </main>
    );
  }

  // --------------------------------------------------
  // DASHBOARD NAVIGATION
  // --------------------------------------------------

  const nav: [Tab, string][] = [
    ["overview", "Overview"],
    ["appointments", "Appointments / Bookings"],
    ["enquiries", "Project enquiries"],
    ["projects", "Portfolio projects"],
    ["testimonials", "Video testimonials"],
    ["reviews", "Client reviews"],
    ["news", "News & updates"],
    ["services", "Services & pricing"],
    ["trainings", "Trainings / Academy"],
  ];

  const pendingAppointments = appointments.filter(
    (item) => item.status === "pending"
  );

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
          {nav.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex items-center justify-between gap-2 rounded-xl px-4 py-3 text-left text-sm ${
                tab === key
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <span>{label}</span>

              {key === "appointments" &&
                pendingAppointments.length > 0 && (
                  <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
                    {pendingAppointments.length}
                  </span>
                )}
            </button>
          ))}
        </nav>

        <div className="mt-7 border-t border-white/10 pt-5 md:mt-12">
          <p className="break-all text-xs text-slate-400">
            {userEmail}
          </p>

          <button
            type="button"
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
              {nav.find(([key]) => key === tab)?.[1]}
            </h1>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            className={secondary}
          >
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
            Loading / saving...
          </p>
        )}

        {/* OVERVIEW */}

        {tab === "overview" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Appointments", appointments.length],
                ["Pending bookings", pendingAppointments.length],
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
                [
                  "Published news",
                  news.filter((item) => item.published).length,
                ],
                [
                  "Active services",
                  services.filter((item) => item.active).length,
                ],
                ["Video testimonials", testimonials.length],
                ["Client reviews", reviews.length],
              ].map(([label, value]) => (
                <div className={panel} key={String(label)}>
                  <p className="text-sm text-slate-400">{label}</p>
                  <p className="mt-3 text-4xl font-bold">{value}</p>
                </div>
              ))}
            </div>

            <div className={`${panel} mt-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold">
                  Latest appointment requests
                </h2>

                <button
                  type="button"
                  onClick={() => setTab("appointments")}
                  className={secondary}
                >
                  Manage bookings →
                </button>
              </div>

              {appointments.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap justify-between gap-3 border-b border-white/10 py-4 last:border-0"
                >
                  <div>
                    <p className="font-semibold">{item.full_name}</p>
                    <p className="text-sm text-slate-400">
                      {meetingTypeLabel(item.meeting_type)} · {item.date} · {item.time}
                    </p>
                  </div>

                  <span className="text-sm text-blue-300">
                    {statusLabel(item.status)}
                  </span>
                </div>
              ))}

              {appointments.length === 0 && (
                <p className="mt-4 text-slate-400">
                  No appointment bookings received yet.
                </p>
              )}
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
                    <p className="font-semibold">{item.client_name}</p>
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

        {/* APPOINTMENTS / BOOKINGS */}

        {tab === "appointments" && (
          <>
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
              <div className={panel}>
                <p className="text-sm text-slate-400">Total bookings</p>
                <p className="mt-2 text-3xl font-bold">
                  {appointments.length}
                </p>
              </div>

              <div className={panel}>
                <p className="text-sm text-slate-400">Awaiting confirmation</p>
                <p className="mt-2 text-3xl font-bold text-yellow-300">
                  {pendingAppointments.length}
                </p>
              </div>

              <div className={panel}>
                <p className="text-sm text-slate-400">Confirmed</p>
                <p className="mt-2 text-3xl font-bold text-green-300">
                  {appointments.filter(
                    (item) => item.status === "confirmed"
                  ).length}
                </p>
              </div>
            </div>

            <div className={panel}>
              <div className="mb-5">
                <h2 className="text-xl font-bold">
                  About page appointment bookings
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Review consultation, video call and chat requests.
                  Bookings remain pending until you confirm them.
                </p>
              </div>

              {appointments.map((item) => (
                <article
                  key={item.id}
                  className="mb-5 rounded-xl border border-white/10 bg-[#07111f] p-5 last:mb-0"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="inline-block rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
                        {meetingTypeLabel(item.meeting_type)}
                      </span>

                      <h3 className="mt-3 text-lg font-bold">
                        {item.full_name}
                      </h3>

                      <p className="mt-1 break-all text-sm text-slate-400">
                        {item.email}
                      </p>
                    </div>

                    <select
                      aria-label={`Booking status for ${item.full_name}`}
                      value={item.status}
                      onChange={(event) =>
                        updateAppointmentStatus(
                          item.id,
                          event.target.value
                        )
                      }
                      className={`${field} w-auto min-w-36`}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                    <div className="rounded-lg bg-[#101e31] p-3">
                      <p className="text-xs text-slate-500">Requested date</p>
                      <p className="mt-1 font-semibold">{item.date}</p>
                    </div>

                    <div className="rounded-lg bg-[#101e31] p-3">
                      <p className="text-xs text-slate-500">Requested time</p>
                      <p className="mt-1 font-semibold">{item.time}</p>
                    </div>

                    <div className="rounded-lg bg-[#101e31] p-3">
                      <p className="text-xs text-slate-500">Timezone</p>
                      <p className="mt-1 font-semibold">{item.timezone}</p>
                    </div>

                    <div className="rounded-lg bg-[#101e31] p-3">
                      <p className="text-xs text-slate-500">WhatsApp</p>
                      <p className="mt-1 font-semibold">
                        {item.whatsapp || "Not provided"}
                      </p>
                    </div>
                  </div>

                  {item.subject && (
                    <div className="mt-4">
                      <p className="text-xs uppercase tracking-wider text-slate-500">
                        Subject
                      </p>
                      <p className="mt-1 font-semibold">{item.subject}</p>
                    </div>
                  )}

                  {item.message && (
                    <div className="mt-4 rounded-xl bg-[#101e31] p-4">
                      <p className="mb-2 text-xs uppercase tracking-wider text-slate-500">
                        Additional details
                      </p>

                      <p className="whitespace-pre-wrap text-sm leading-7 text-slate-200">
                        {item.message}
                      </p>
                    </div>
                  )}

                  <p className="mt-4 text-xs text-slate-500">
                    Submitted: {formatDate(item.created_at)}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateAppointmentStatus(item.id, "confirmed")}
                      className={primary}
                    >
                      Confirm booking
                    </button>

                    <button
                      type="button"
                      onClick={() => rescheduleAppointment(item)}
                      className={secondary}
                    >
                      Reschedule
                    </button>

                    <button
                      type="button"
                      onClick={() => appointmentEmail(item)}
                      className={secondary}
                    >
                      Email client ↗
                    </button>

                    <button
                      type="button"
                      onClick={() => appointmentWhatsApp(item)}
                      className={secondary}
                    >
                      WhatsApp client ↗
                    </button>

                    <button
                      type="button"
                      onClick={() => updateAppointmentStatus(item.id, "completed")}
                      className={secondary}
                    >
                      Mark completed
                    </button>

                    <button
                      type="button"
                      onClick={() => updateAppointmentStatus(item.id, "cancelled")}
                      className={danger}
                    >
                      Cancel booking
                    </button>
                  </div>
                </article>
              ))}

              {appointments.length === 0 && (
                <p className="py-8 text-center text-slate-400">
                  No appointment bookings yet. New bookings from your About page will appear here.
                </p>
              )}
            </div>
          </>
        )}

        {/* PROJECT ENQUIRIES */}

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
                    {[
                      "pending",
                      "reviewing",
                      "accepted",
                      "completed",
                      "cancelled",
                    ].map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                  <p>Category: {item.project_type || "Not specified"}</p>
                  <p>WhatsApp: {item.whatsapp || "Not provided"}</p>
                  <p>Delivery: {item.delivery_date || "Not specified"}</p>
                  <p>Budget: {item.budget || "Not specified"}</p>
                  <p className="sm:col-span-2">
                    Received: {formatDate(item.created_at)}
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
                    type="button"
                    onClick={() => emailReply(item)}
                    className={primary}
                  >
                    Reply by email ↗
                  </button>

                  <button
                    type="button"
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

        {/* PORTFOLIO PROJECTS */}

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
                  setProject({ ...project, title: event.target.value })
                }
                className={field}
              />

              <input
                placeholder="Category"
                value={project.category}
                onChange={(event) =>
                  setProject({ ...project, category: event.target.value })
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
                  setProject({ ...project, status: event.target.value })
                }
                className={field}
              >
                <option value="in_progress">In development</option>
                <option value="completed">Completed</option>
                <option value="live">Live</option>
                <option value="project_kickoff">Project kickoff</option>
              </select>

              <label className="block text-sm text-slate-300">
                Project cover photo (maximum 5 MB)
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) =>
                  setProjectPhoto(event.target.files?.[0] || null)
                }
                className="block w-full text-sm text-slate-300"
                required
              />

              <button
                type="submit"
                disabled={loading}
                className={primary}
              >
                Upload project and photo
              </button>

              <p className="text-xs text-slate-500">
                New projects are saved as unpublished.
              </p>
            </form>

            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">
                Saved projects
              </h2>

              {projects.map((item) => (
                <div
                  key={item.id}
                  className="mb-5 flex flex-col gap-4 border-b border-white/10 pb-5 last:mb-0 last:border-0 sm:flex-row"
                >
                  {item.image_url && (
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
                      {item.published ? "Published" : "Hidden"}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => toggleProject(item)}
                        className={secondary}
                      >
                        {item.published ? "Hide project" : "Publish project"}
                      </button>

                      <button
                        type="button"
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

        {/* VIDEO TESTIMONIALS */}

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
                onChange={(event) => setClientName(event.target.value)}
                className={field}
              />

              <input
                required
                placeholder="Client location"
                value={clientLocation}
                onChange={(event) => setClientLocation(event.target.value)}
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
                Upload video
              </button>

              <p className="text-xs text-slate-500">
                Maximum video size: 100 MB. Uploaded videos remain hidden until published.
              </p>
            </form>

            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">
                Saved testimonials
              </h2>

              {testimonials.map((item) => (
                <div
                  key={item.id}
                  className="mb-6 border-b border-white/10 pb-6 last:mb-0 last:border-0"
                >
                  <video
                    src={item.video_url}
                    controls
                    preload="metadata"
                    className="mb-3 max-h-72 w-full rounded-xl bg-black"
                  />

                  <p className="font-semibold">{item.client_name}</p>

                  <p className="text-sm text-slate-400">
                    {item.location}
                  </p>

                  <p className="mt-1 text-xs text-blue-300">
                    {item.published ? "Published" : "Hidden"}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => toggleTestimonial(item)}
                      className={secondary}
                    >
                      {item.published ? "Hide" : "Publish"}
                    </button>

                    <button
                      type="button"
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

        {/* CLIENT REVIEWS */}

        {tab === "reviews" && (
          <div className={panel}>
            <h2 className="mb-5 text-xl font-bold">
              Manage client reviews
            </h2>

            {reviews.map((item) => {
              const rating = Math.min(
                5,
                Math.max(0, Number(item.rating) || 0)
              );

              return (
                <div
                  key={item.id}
                  className="mb-5 flex flex-col gap-4 border-b border-white/10 pb-5 last:border-0"
                >
                  <div className="flex items-center gap-4">
                    {item.photo_url && (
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
                        {"★".repeat(rating)}
                        {"☆".repeat(5 - rating)}
                      </span>

                      <p className="mt-1 text-xs text-blue-300">
                        {item.approved
                          ? "Published"
                          : "Awaiting publication"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={secondary}
                      onClick={() => toggleReview(item)}
                    >
                      {item.approved ? "Hide review" : "Publish review"}
                    </button>

                    <button
                      type="button"
                      className={danger}
                      onClick={() => deleteReview(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}

            {reviews.length === 0 && (
              <p className="text-slate-400">
                No client reviews submitted yet.
              </p>
            )}
          </div>
        )}

        {/* NEWS AND UPDATES */}

        {tab === "news" && (
          <>
            <form
              onSubmit={saveNews}
              className={`${panel} mb-6 space-y-4`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold">
                  {editingNewsId
                    ? "Edit news post"
                    : "Create news / latest update"}
                </h2>

                {editingNewsId && (
                  <button
                    type="button"
                    onClick={resetNewsForm}
                    className={secondary}
                  >
                    Cancel editing
                  </button>
                )}
              </div>

              <input
                required
                maxLength={180}
                placeholder="News title — e.g. December Season 50% Off"
                value={newsForm.title}
                onChange={(event) =>
                  setNewsForm({
                    ...newsForm,
                    title: event.target.value,
                  })
                }
                className={field}
              />

              <textarea
                rows={2}
                maxLength={300}
                placeholder="Short summary for homepage and news cards"
                value={newsForm.excerpt}
                onChange={(event) =>
                  setNewsForm({
                    ...newsForm,
                    excerpt: event.target.value,
                  })
                }
                className={field}
              />

              <textarea
                required
                rows={9}
                placeholder="Full announcement details..."
                value={newsForm.content}
                onChange={(event) =>
                  setNewsForm({
                    ...newsForm,
                    content: event.target.value,
                  })
                }
                className={field}
              />

              <label className="block text-sm text-slate-300">
                Thumbnail image (JPG, PNG or WebP — maximum 5 MB)
              </label>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) =>
                  setNewsPhoto(event.target.files?.[0] || null)
                }
                className="block w-full text-sm text-slate-300"
              />

              <button
                type="submit"
                disabled={loading}
                className={primary}
              >
                {loading
                  ? "Saving..."
                  : editingNewsId
                    ? "Save news changes"
                    : "Save news post"}
              </button>

              <p className="text-xs leading-5 text-slate-500">
                Posts are saved as unpublished. Use Publish below when you want the announcement visible on the website.
              </p>
            </form>

            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">
                News library
              </h2>

              {news.map((item) => (
                <article
                  key={item.id}
                  className="mb-5 flex flex-col gap-4 border-b border-white/10 pb-5 last:mb-0 last:border-0 sm:flex-row"
                >
                  {item.thumbnail_url && (
                    <img
                      src={item.thumbnail_url}
                      alt={item.title}
                      className="h-32 w-full rounded-xl object-cover sm:w-44"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{item.title}</h3>

                    <p className="mt-1 text-sm text-slate-400">
                      {item.excerpt}
                    </p>

                    <p className="mt-2 text-xs text-blue-300">
                      {item.published ? "Published" : "Unpublished"} · /news/{item.slug}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => editNews(item)}
                        className={secondary}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleNews(item)}
                        className={secondary}
                      >
                        {item.published ? "Hide" : "Publish"}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteNews(item)}
                        className={danger}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}

              {news.length === 0 && (
                <p className="text-slate-400">
                  No news posts yet.
                </p>
              )}
            </div>
          </>
        )}

        {/* SERVICES AND PRICING */}

        {tab === "services" && (
          <>
            <form
              onSubmit={saveService}
              className={`${panel} mb-6 space-y-4`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold">
                  {editingServiceId
                    ? "Edit service and price"
                    : "Add a service"}
                </h2>

                {editingServiceId && (
                  <button
                    type="button"
                    onClick={resetServiceForm}
                    className={secondary}
                  >
                    Cancel editing
                  </button>
                )}
              </div>

              <input
                required
                maxLength={140}
                placeholder="Service name"
                value={serviceForm.title}
                onChange={(event) =>
                  setServiceForm({
                    ...serviceForm,
                    title: event.target.value,
                  })
                }
                className={field}
              />

              <select
                value={serviceForm.category}
                onChange={(event) =>
                  setServiceForm({
                    ...serviceForm,
                    category: event.target.value as Service["category"],
                  })
                }
                className={field}
              >
                <option value="Developer Services">
                  Developer Services
                </option>
                <option value="Development Work">
                  Development Work
                </option>
              </select>

              <textarea
                required
                rows={4}
                placeholder="Explain what this service includes"
                value={serviceForm.description}
                onChange={(event) =>
                  setServiceForm({
                    ...serviceForm,
                    description: event.target.value,
                  })
                }
                className={field}
              />

              <textarea
                rows={4}
                placeholder={"One feature per line\nResponsive design\nPayment integration"}
                value={serviceForm.features}
                onChange={(event) =>
                  setServiceForm({
                    ...serviceForm,
                    features: event.target.value,
                  })
                }
                className={field}
              />

              <label className="block text-sm text-slate-300">
                Pricing type
              </label>

              <select
                value={serviceForm.price_type}
                onChange={(event) =>
                  setServiceForm({
                    ...serviceForm,
                    price_type: event.target.value as Service["price_type"],
                  })
                }
                className={field}
              >
                <option value="quote">
                  Custom quote — contact for price
                </option>
                <option value="fixed">
                  Fixed price — exact amount
                </option>
                <option value="starting_at">
                  Starting price — from this amount
                </option>
              </select>

              {serviceForm.price_type !== "quote" && (
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  placeholder="Price in USD (e.g. 250)"
                  value={serviceForm.price_usd}
                  onChange={(event) =>
                    setServiceForm({
                      ...serviceForm,
                      price_usd: event.target.value,
                    })
                  }
                  className={field}
                />
              )}

              <input
                placeholder="Optional price label"
                value={serviceForm.price_label}
                onChange={(event) =>
                  setServiceForm({
                    ...serviceForm,
                    price_label: event.target.value,
                  })
                }
                className={field}
              />

              <input
                placeholder="Estimated delivery time (optional)"
                value={serviceForm.delivery_time}
                onChange={(event) =>
                  setServiceForm({
                    ...serviceForm,
                    delivery_time: event.target.value,
                  })
                }
                className={field}
              />

              <input
                type="number"
                placeholder="Display order (0, 1, 2...)"
                value={serviceForm.sort_order}
                onChange={(event) =>
                  setServiceForm({
                    ...serviceForm,
                    sort_order: event.target.value,
                  })
                }
                className={field}
              />

              <button
                type="submit"
                disabled={loading}
                className={primary}
              >
                {loading
                  ? "Saving..."
                  : editingServiceId
                    ? "Save service changes"
                    : "Add service"}
              </button>
            </form>

            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">
                Services and live prices
              </h2>

              {services.map((item) => (
                <article
                  key={item.id}
                  className="mb-5 border-b border-white/10 pb-5 last:mb-0 last:border-0"
                >
                  <div>
                    <p className="text-xs uppercase tracking-wider text-blue-300">
                      {item.category}
                    </p>

                    <h3 className="mt-1 text-lg font-bold">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-300">
                      {item.description}
                    </p>

                    {Array.isArray(item.features) &&
                      item.features.length > 0 && (
                        <ul className="mt-3 space-y-1 text-sm text-slate-400">
                          {item.features.map((feature, index) => (
                            <li key={`${item.id}-${index}`}>
                              ✦ {feature}
                            </li>
                          ))}
                        </ul>
                      )}

                    <p className="mt-3 text-xl font-bold text-blue-300">
                      {priceText(item)}
                      <span className="text-xs font-normal text-slate-400">
                        {" "}USD
                      </span>
                    </p>

                    {item.delivery_time && (
                      <p className="mt-1 text-xs text-slate-400">
                        Delivery: {item.delivery_time}
                      </p>
                    )}

                    <p className="mt-2 text-xs text-slate-400">
                      {item.active
                        ? "Visible on website"
                        : "Hidden from website"}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => editService(item)}
                      className={secondary}
                    >
                      Edit service / price
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleService(item)}
                      className={secondary}
                    >
                      {item.active ? "Hide" : "Show"}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteService(item)}
                      className={danger}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}

              {services.length === 0 && (
                <p className="text-slate-400">
                  No services created yet.
                </p>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
