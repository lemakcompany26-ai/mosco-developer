"use client";
import PaymentManagement from "./payment-management";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../../lib/supabase-browser";

type Tab =
  | "overview" | "appointments" | "enquiries" | "projects"
  | "testimonials" | "reviews" | "news" | "services" | "trainings" | "paymentmanagement";

type Appointment = {
  id: string; full_name: string; email: string; whatsapp: string | null;
  meeting_type: string; date: string; time: string; timezone: string;
  subject: string | null; message: string | null; status: string; created_at: string;
};

type Enquiry = {
  id: string; client_name: string; email: string; whatsapp: string | null;
  project_title: string; project_type: string | null; project_description: string;
  delivery_date: string | null; budget: string | null; status: string; created_at: string;
};

type Project = {
  id: string; title: string; description: string | null; category: string | null;
  image_url: string | null; project_url: string | null; github_url: string | null;
  status: string; published: boolean; created_at: string;
};

type Testimonial = {
  id: string; client_name: string; location: string; video_url: string;
  thumbnail_url: string | null; description: string | null; published: boolean;
  created_at?: string;
};

type Review = {
  id: string; client_name: string; location: string; rating: number;
  photo_url: string | null; approved: boolean; created_at: string;
};

type NewsItem = {
  id: string; title: string; slug: string; excerpt: string | null; content: string;
  thumbnail_url: string | null; published: boolean; published_at: string | null;
  created_at: string;
};

type Service = {
  id: string; title: string; slug: string;
  category: "Developer Services" | "Development Work";
  description: string; features: string[] | null;
  price_type: "fixed" | "starting_at" | "quote"; price_usd: number | null;
  price_label: string | null; delivery_time: string | null;
  active: boolean; sort_order: number;
};

type TrainingProgram = {
  id: string; title: string; slug: string; short_description: string;
  description: string; duration: string; level: string; learning_format: string;
  prerequisites: string | null; syllabus: string[]; active: boolean;
  sort_order: number; created_at: string;
};

type TrainingApplication = {
  id: string; application_number: string; full_name: string; email: string;
  phone: string; whatsapp: string | null; country: string; city: string | null;
  programme_id: string; education_level: string; current_occupation: string | null;
  experience_level: string; previous_experience: string | null;
  learning_goals: string; motivation: string; weekly_availability: string;
  preferred_schedule: string; interview_preference: string; timezone: string | null;
  portfolio_url: string | null; answers: Record<string, unknown>;
  status: string; admin_notes: string | null; admin_response: string | null;
  submitted_at: string; enrolled_at: string | null;
};

type TrainingInterview = {
  id: string; application_id: string; scheduled_at: string;
  duration_minutes: number; meeting_url: string | null;
  meeting_platform: string; status: string; admin_message: string | null;
  client_message: string | null; created_at: string;
};

const ADMIN_EMAIL = "developer.mosco.dev@gmail.com";

const EMPTY_NEWS = { title: "", excerpt: "", content: "" };
const EMPTY_SERVICE = {
  title: "", category: "Development Work" as "Developer Services" | "Development Work",
  description: "", features: "", price_type: "quote" as "fixed" | "starting_at" | "quote",
  price_usd: "", price_label: "", delivery_time: "", sort_order: "0",
};
const EMPTY_PROJECT = {
  title: "", category: "", description: "", project_url: "",
  github_url: "", status: "in_progress",
};
const EMPTY_PROGRAM = {
  title: "", short_description: "", description: "", duration: "To be announced",
  level: "Beginner", learning_format: "Online", prerequisites: "",
  syllabus: "", sort_order: "0",
};
const EMPTY_INTERVIEW = {
  scheduled_at: "", duration_minutes: "30", meeting_url: "",
  meeting_platform: "Google Meet", admin_message: "", client_message: "",
};

const APPLICATION_STATUSES = [
  "submitted", "under_review", "interview_scheduled",
  "accepted", "waitlisted", "rejected", "withdrawn",
];

const INTERVIEW_STATUSES = [
  "scheduled", "rescheduled", "completed", "cancelled", "no_show",
];

const makeSlug = (v: string) =>
  v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const formatDate = (v: string) => {
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleString();
};

const meetingTypeLabel = (v: string) =>
  ({ consultation: "Consultation", video_call: "Video call", chat: "Chat" }[v] || v.replaceAll("_", " "));

const statusLabel = (v: string) => v.replaceAll("_", " ");

const toLocalDateTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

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

  const [trainingPrograms, setTrainingPrograms] = useState<TrainingProgram[]>([]);
  const [trainingApplications, setTrainingApplications] = useState<TrainingApplication[]>([]);
  const [trainingInterviews, setTrainingInterviews] = useState<TrainingInterview[]>([]);
  const [applicationSearch, setApplicationSearch] = useState("");
  const [applicationFilter, setApplicationFilter] = useState("all");
  const [selectedApplication, setSelectedApplication] = useState<string | null>(null);
  const [applicationResponse, setApplicationResponse] = useState("");
  const [applicationNotes, setApplicationNotes] = useState("");
  const [programForm, setProgramForm] = useState(EMPTY_PROGRAM);
  const [editingProgramId, setEditingProgramId] = useState<string | null>(null);
  const [interviewForm, setInterviewForm] = useState(EMPTY_INTERVIEW);
  const [editingInterviewId, setEditingInterviewId] = useState<string | null>(null);
  const [interviewApplicationId, setInterviewApplicationId] = useState("");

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

  const panel = "rounded-2xl border border-white/10 bg-[#101e31] p-5 md:p-7";
  const field = "w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-3 text-white outline-none focus:border-blue-500";
  const primary = "rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50";
  const secondary = "rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-200 transition hover:border-blue-400";
  const danger = "rounded-xl border border-red-500/30 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/10";

  const clearMessages = () => { setError(""); setNotice(""); };

  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (!mounted) return;

      if (sessionError || !data.session?.user) {
        setAdminId(""); setUserEmail(""); setChecking(false); return;
      }

      const currentUser = data.session.user;
      const normalizedEmail = currentUser.email?.toLowerCase() || "";

      if (normalizedEmail !== ADMIN_EMAIL.toLowerCase()) {
        await supabase.auth.signOut();
        if (!mounted) return;
        setAdminId(""); setUserEmail("");
        setError("This email is not authorized to access the admin dashboard.");
        setChecking(false);
        return;
      }

      setAdminId(currentUser.id);
      setUserEmail(normalizedEmail);
      setChecking(false);
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const normalizedEmail = session?.user.email?.toLowerCase() || "";

      if (session?.user && normalizedEmail === ADMIN_EMAIL.toLowerCase()) {
        setAdminId(session.user.id);
        setUserEmail(normalizedEmail);
      } else {
        setAdminId("");
        setUserEmail("");
      }
      setChecking(false);
    });

    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);

  async function requestMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();
    setLinkSent(false);

    if (email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      return setError("Only the authorized MOSCO Developer email can sign in.");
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

      if (authError) return setError(authError.message);
      setLinkSent(true);
      setNotice("Secure sign-in link sent. Check your email inbox and spam folder.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send sign-in link.");
    } finally {
      setSendingLink(false);
    }
  }

  async function logout() {
    clearMessages();
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) return setError(signOutError.message);
    setAdminId(""); setUserEmail(""); setTab("overview");
  }

  const loadDashboard = useCallback(async () => {
    if (!adminId) return;

    setLoading(true);
    setError("");

    try {
      const [a, e, p, t, r, n, s, tp, ta, ti] = await Promise.all([
        supabase.from("meeting_bookings").select("*").order("created_at", { ascending: false }),
        supabase.from("project_enquiries").select("*").order("created_at", { ascending: false }),
        supabase.from("portfolio_projects").select("*").order("created_at", { ascending: false }),
        supabase.from("video_testimonials").select("*").order("created_at", { ascending: false }),
        supabase.from("client_reviews").select("*").order("created_at", { ascending: false }),
        supabase.from("site_news").select("*").order("created_at", { ascending: false }),
        supabase.from("developer_services").select("*").order("sort_order", { ascending: true }),
        supabase.from("training_programs").select("*").order("sort_order", { ascending: true }),
        supabase.from("training_applications").select("*").order("submitted_at", { ascending: false }),
        supabase.from("training_interviews").select("*").order("scheduled_at", { ascending: true }),
      ]);

      const firstError = [a.error, e.error, p.error, t.error, r.error, n.error, s.error, tp.error, ta.error, ti.error].find(Boolean);
      if (firstError) return setError(firstError.message);

      setAppointments((a.data || []) as Appointment[]);
      setEnquiries((e.data || []) as Enquiry[]);
      setProjects((p.data || []) as Project[]);
      setTestimonials((t.data || []) as Testimonial[]);
      setReviews((r.data || []) as Review[]);
      setNews((n.data || []) as NewsItem[]);
      setServices((s.data || []) as Service[]);
      setTrainingPrograms((tp.data || []) as TrainingProgram[]);
      setTrainingApplications((ta.data || []) as TrainingApplication[]);
      setTrainingInterviews((ti.data || []) as TrainingInterview[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [adminId]);

  useEffect(() => {
    if (adminId) loadDashboard();
  }, [adminId, loadDashboard]);

  async function updateAppointmentStatus(id: string, status: string) {
    clearMessages();
    const { error: updateError } = await supabase.from("meeting_bookings").update({ status }).eq("id", id);
    if (updateError) return setError(updateError.message);
    setNotice(`Appointment marked as ${statusLabel(status)}.`);
    await loadDashboard();
  }

  function appointmentEmail(item: Appointment) {
    const subject = encodeURIComponent(`Re: ${item.subject || meetingTypeLabel(item.meeting_type)} — MOSCO Developer`);
    const body = encodeURIComponent(
      `Hello ${item.full_name},\n\nThank you for booking a ${meetingTypeLabel(item.meeting_type).toLowerCase()} with MOSCO Developer.\n\nYour requested appointment is:\nDate: ${item.date}\nTime: ${item.time}\nTimezone: ${item.timezone}\n\nI will be in touch regarding your booking.\n\nRegards,\nMOSCO Developer`
    );
    window.location.href = `mailto:${item.email}?subject=${subject}&body=${body}`;
  }

  function appointmentWhatsApp(item: Appointment) {
    const number = (item.whatsapp || "").replace(/\D/g, "");
    if (!number) return setError("This client did not provide a WhatsApp number.");

    const message = encodeURIComponent(
      `Hello ${item.full_name}, this is MOSCO Developer. I received your ${meetingTypeLabel(item.meeting_type).toLowerCase()} booking request for ${item.date} at ${item.time} (${item.timezone}). I would like to discuss your appointment.`
    );

    window.open(`https://wa.me/${number}?text=${message}`, "_blank", "noopener,noreferrer");
  }

  async function rescheduleAppointment(item: Appointment) {
    clearMessages();

    const nextDate = window.prompt("Enter the new appointment date (YYYY-MM-DD):", item.date);
    if (nextDate === null) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nextDate.trim())) return setError("Enter the date in YYYY-MM-DD format.");

    const nextTime = window.prompt("Enter the new appointment time:", item.time);
    if (nextTime === null) return;
    if (!nextTime.trim()) return setError("Appointment time cannot be empty.");

    const nextTimezone = window.prompt("Enter the appointment timezone:", item.timezone);
    if (nextTimezone === null) return;
    if (!nextTimezone.trim()) return setError("Appointment timezone cannot be empty.");

    const { error: updateError } = await supabase.from("meeting_bookings")
      .update({ date: nextDate.trim(), time: nextTime.trim(), timezone: nextTimezone.trim() })
      .eq("id", item.id);

    if (updateError) return setError(updateError.message);
    setNotice("Appointment rescheduled successfully.");
    await loadDashboard();
  }

  async function updateEnquiry(id: string, status: string) {
    clearMessages();
    const { error: updateError } = await supabase.from("project_enquiries").update({ status }).eq("id", id);
    if (updateError) return setError(updateError.message);
    setNotice("Project request status updated.");
    await loadDashboard();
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
    clearMessages();

    if (!project.title.trim()) return setError("Enter a project title.");
    if (!projectPhoto) return setError("Please choose a project photo.");
    if (!projectPhoto.type.startsWith("image/")) return setError("Choose a valid image.");
    if (projectPhoto.size > 5 * 1024 * 1024) return setError("Project photos must be 5 MB or smaller.");
    if (!adminId) return setError("Your administrator session has expired.");

    setLoading(true);

    try {
      const extension = projectPhoto.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${adminId}/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage.from("client-photos")
        .upload(path, projectPhoto, { contentType: projectPhoto.type });

      if (uploadError) return setError(`Photo upload failed: ${uploadError.message}`);

      const { data: photoData } = supabase.storage.from("client-photos").getPublicUrl(path);

      const { error: insertError } = await supabase.from("portfolio_projects").insert({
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
        return setError(insertError.message);
      }

      setProject(EMPTY_PROJECT);
      setProjectPhoto(null);
      setNotice("Project uploaded. Publish it when ready.");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to upload project.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleProject(item: Project) {
    clearMessages();
    const { error: updateError } = await supabase.from("portfolio_projects")
      .update({ published: !item.published }).eq("id", item.id);

    if (updateError) return setError(updateError.message);
    setNotice(item.published ? "Project hidden." : "Project published.");
    await loadDashboard();
  }

  async function deleteProject(item: Project) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    clearMessages();

    const { error: deleteError } = await supabase.from("portfolio_projects").delete().eq("id", item.id);
    if (deleteError) return setError(deleteError.message);

    setNotice("Project deleted.");
    await loadDashboard();
  }

  async function uploadTestimonial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!clientName.trim() || !clientLocation.trim()) return setError("Enter the client's name and location.");
    if (!videoFile) return setError("Choose a video file.");
    if (!videoFile.type.startsWith("video/")) return setError("Choose a valid video.");
    if (videoFile.size > 100 * 1024 * 1024) return setError("Video must be 100 MB or smaller.");
    if (!adminId) return setError("Your administrator session has expired.");

    setLoading(true);

    try {
      const extension = videoFile.name.split(".").pop()?.toLowerCase() || "mp4";
      const path = `${adminId}/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage.from("client-testimonials")
        .upload(path, videoFile, { contentType: videoFile.type });

      if (uploadError) return setError(`Video upload failed: ${uploadError.message}`);

      const { data: videoData } = supabase.storage.from("client-testimonials").getPublicUrl(path);

      const { error: insertError } = await supabase.from("video_testimonials").insert({
        client_name: clientName.trim(),
        location: clientLocation.trim(),
        video_url: videoData.publicUrl,
        published: false,
      });

      if (insertError) {
        await supabase.storage.from("client-testimonials").remove([path]);
        return setError(insertError.message);
      }

      setClientName("");
      setClientLocation("");
      setVideoFile(null);
      setNotice("Video uploaded. Publish it when ready.");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to upload testimonial.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleTestimonial(item: Testimonial) {
    clearMessages();
    const { error: updateError } = await supabase.from("video_testimonials")
      .update({ published: !item.published }).eq("id", item.id);

    if (updateError) return setError(updateError.message);
    setNotice(item.published ? "Testimonial hidden." : "Testimonial published.");
    await loadDashboard();
  }

  async function deleteTestimonial(item: Testimonial) {
    if (!window.confirm("Delete this video testimonial?")) return;
    clearMessages();

    const { error: deleteError } = await supabase.from("video_testimonials").delete().eq("id", item.id);
    if (deleteError) return setError(deleteError.message);

    setNotice("Testimonial deleted.");
    await loadDashboard();
  }

  async function toggleReview(item: Review) {
    clearMessages();
    const { error: updateError } = await supabase.from("client_reviews")
      .update({ approved: !item.approved }).eq("id", item.id);

    if (updateError) return setError(updateError.message);
    setNotice(item.approved ? "Review hidden." : "Review published.");
    await loadDashboard();
  }

  async function deleteReview(id: string) {
    if (!window.confirm("Delete this client review?")) return;
    clearMessages();

    const { error: deleteError } = await supabase.from("client_reviews").delete().eq("id", id);
    if (deleteError) return setError(deleteError.message);

    setNotice("Client review deleted.");
    await loadDashboard();
  }

  function editNews(item: NewsItem) {
    setEditingNewsId(item.id);
    setNewsForm({ title: item.title, excerpt: item.excerpt || "", content: item.content });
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

    if (!newsForm.title.trim() || !newsForm.content.trim()) return setError("News title and full details are required.");
    if (!makeSlug(newsForm.title)) return setError("Enter a title containing letters or numbers.");
    if (newsPhoto && !newsPhoto.type.startsWith("image/")) return setError("Choose a valid thumbnail image.");
    if (newsPhoto && newsPhoto.size > 5 * 1024 * 1024) return setError("News thumbnail must be 5 MB or smaller.");
    if (!adminId) return setError("Your administrator session has expired.");

    setLoading(true);

    try {
      let thumbnailUrl: string | null = null;

      if (newsPhoto) {
        const extension = newsPhoto.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${adminId}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage.from("site-news")
          .upload(path, newsPhoto, { contentType: newsPhoto.type });

        if (uploadError) return setError(`Thumbnail upload failed: ${uploadError.message}`);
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

      const currentEditingId = editingNewsId;
      const result = currentEditingId
        ? await supabase.from("site_news").update(payload).eq("id", currentEditingId)
        : await supabase.from("site_news").insert({ ...payload, published: false });

      if (result.error) return setError(result.error.message);

      resetNewsForm();
      setNotice(currentEditingId ? "News post updated." : "News post saved as unpublished.");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save news post.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleNews(item: NewsItem) {
    clearMessages();
    const next = !item.published;

    const { error: updateError } = await supabase.from("site_news").update({
      published: next,
      published_at: next ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    }).eq("id", item.id);

    if (updateError) return setError(updateError.message);
    setNotice(next ? "News published on your website." : "News hidden from the website.");
    await loadDashboard();
  }

  async function deleteNews(item: NewsItem) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    clearMessages();

    const { error: deleteError } = await supabase.from("site_news").delete().eq("id", item.id);
    if (deleteError) return setError(deleteError.message);

    if (editingNewsId === item.id) resetNewsForm();
    setNotice("News post deleted.");
    await loadDashboard();
  }

  function editService(item: Service) {
    setEditingServiceId(item.id);
    setServiceForm({
      title: item.title,
      category: item.category,
      description: item.description,
      features: Array.isArray(item.features) ? item.features.join("\n") : "",
      price_type: item.price_type,
      price_usd: item.price_usd == null ? "" : String(item.price_usd),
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

    if (!serviceForm.title.trim() || !serviceForm.description.trim()) return setError("Service title and description are required.");

    const price = serviceForm.price_usd.trim() === "" ? null : Number(serviceForm.price_usd);
    if (serviceForm.price_type !== "quote" && (price === null || !Number.isFinite(price) || price < 0)) {
      return setError("Enter a valid USD price for fixed or starting prices.");
    }

    const slug = makeSlug(serviceForm.title);
    if (!slug) return setError("Enter a service title containing letters or numbers.");

    const features = serviceForm.features.split("\n").map((v) => v.trim()).filter(Boolean);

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

    try {
      const currentEditingId = editingServiceId;
      const result = currentEditingId
        ? await supabase.from("developer_services").update(payload).eq("id", currentEditingId)
        : await supabase.from("developer_services").insert(payload);

      if (result.error) return setError(result.error.message);

      resetServiceForm();
      setNotice(currentEditingId ? "Service updated." : "Service added.");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save service.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleService(item: Service) {
    clearMessages();

    const { error: updateError } = await supabase.from("developer_services").update({
      active: !item.active,
      updated_at: new Date().toISOString(),
    }).eq("id", item.id);

    if (updateError) return setError(updateError.message);
    setNotice(item.active ? "Service hidden from the website." : "Service is now visible.");
    await loadDashboard();
  }

  async function deleteService(item: Service) {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    clearMessages();

    const { error: deleteError } = await supabase.from("developer_services").delete().eq("id", item.id);
    if (deleteError) return setError(deleteError.message);

    if (editingServiceId === item.id) resetServiceForm();
    setNotice("Service deleted.");
    await loadDashboard();
  }

  function priceText(item: Service) {
    if (item.price_type === "quote") return item.price_label || "Custom quote";
    const amount = `$${Number(item.price_usd || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2, maximumFractionDigits: 2,
    })}`;
    return item.price_type === "starting_at" ? `From ${amount}` : amount;
  }

  // TRAININGS / ACADEMY

  function programName(programId: string) {
    return trainingPrograms.find((p) => p.id === programId)?.title || "Programme unavailable";
  }

  function openApplication(item: TrainingApplication) {
    setSelectedApplication(item.id);
    setApplicationResponse(item.admin_response || "");
    setApplicationNotes(item.admin_notes || "");
    setInterviewApplicationId(item.id);
    setInterviewForm(EMPTY_INTERVIEW);
    setEditingInterviewId(null);
  }

  async function saveApplicationReview(item: TrainingApplication) {
    clearMessages();

    const { error: updateError } = await supabase.from("training_applications").update({
      admin_response: applicationResponse.trim() || null,
      admin_notes: applicationNotes.trim() || null,
      updated_at: new Date().toISOString(),
    }).eq("id", item.id);

    if (updateError) return setError(updateError.message);

    setNotice("Application response and internal notes saved.");
    await loadDashboard();
  }

  async function changeApplicationStatus(item: TrainingApplication, status: string) {
    clearMessages();

    const { error: updateError } = await supabase.from("training_applications")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", item.id);

    if (updateError) return setError(updateError.message);

    setNotice(`Application ${item.application_number} marked as ${statusLabel(status)}.`);
    await loadDashboard();
  }

  async function markApplicationEnrolled(item: TrainingApplication) {
    clearMessages();

    if (item.status !== "accepted") {
      return setError("Accept this applicant before marking them as enrolled.");
    }

    if (item.enrolled_at) {
      return setError("This applicant has already been marked as enrolled.");
    }

    const { error: updateError } = await supabase.from("training_applications")
      .update({ enrolled_at: new Date().toISOString() })
      .eq("id", item.id);

    if (updateError) return setError(updateError.message);

    setNotice(`${item.full_name} has been marked as enrolled.`);
    await loadDashboard();
  }

  function editProgram(item: TrainingProgram) {
    setEditingProgramId(item.id);
    setProgramForm({
      title: item.title,
      short_description: item.short_description || "",
      description: item.description || "",
      duration: item.duration || "",
      level: item.level || "Beginner",
      learning_format: item.learning_format || "Online",
      prerequisites: item.prerequisites || "",
      syllabus: Array.isArray(item.syllabus) ? item.syllabus.join("\n") : "",
      sort_order: String(item.sort_order ?? 0),
    });
    clearMessages();
    setNotice("Editing training programme.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetProgramForm() {
    setEditingProgramId(null);
    setProgramForm(EMPTY_PROGRAM);
  }

  async function saveProgram(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!programForm.title.trim()) return setError("Enter a programme title.");
    if (!programForm.short_description.trim()) return setError("Enter a short programme description.");
    if (!programForm.description.trim()) return setError("Enter the full programme description.");

    const slug = makeSlug(programForm.title);
    if (!slug) return setError("Enter a valid programme title.");

    const payload = {
      title: programForm.title.trim(),
      slug,
      short_description: programForm.short_description.trim(),
      description: programForm.description.trim(),
      duration: programForm.duration.trim() || "To be announced",
      level: programForm.level,
      learning_format: programForm.learning_format,
      prerequisites: programForm.prerequisites.trim() || null,
      syllabus: programForm.syllabus.split("\n").map((v) => v.trim()).filter(Boolean),
      sort_order: Number(programForm.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };

    setLoading(true);

    try {
      const result = editingProgramId
        ? await supabase.from("training_programs").update(payload).eq("id", editingProgramId)
        : await supabase.from("training_programs").insert({ ...payload, active: true });

      if (result.error) return setError(result.error.message);

      resetProgramForm();
      setNotice(editingProgramId ? "Training programme updated." : "Training programme created and activated.");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save training programme.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleProgram(item: TrainingProgram) {
    clearMessages();

    const { error: updateError } = await supabase.from("training_programs")
      .update({ active: !item.active, updated_at: new Date().toISOString() })
      .eq("id", item.id);

    if (updateError) return setError(updateError.message);

    setNotice(item.active ? "Programme deactivated. It will no longer appear on the application form." : "Programme activated and available for applications.");
    await loadDashboard();
  }

  async function deleteProgram(item: TrainingProgram) {
    const linkedApplications = trainingApplications.filter((a) => a.programme_id === item.id).length;

    if (linkedApplications > 0) {
      return setError(`This programme has ${linkedApplications} application(s). Deactivate it instead of deleting it to preserve application history.`);
    }

    if (!window.confirm(`Delete programme "${item.title}"?`)) return;
    clearMessages();

    const { error: deleteError } = await supabase.from("training_programs").delete().eq("id", item.id);
    if (deleteError) return setError(deleteError.message);

    if (editingProgramId === item.id) resetProgramForm();
    setNotice("Training programme deleted.");
    await loadDashboard();
  }

  function editInterview(item: TrainingInterview) {
    setInterviewApplicationId(item.application_id);
    setEditingInterviewId(item.id);
    setInterviewForm({
      scheduled_at: toLocalDateTime(item.scheduled_at),
      duration_minutes: String(item.duration_minutes),
      meeting_url: item.meeting_url || "",
      meeting_platform: item.meeting_platform || "Google Meet",
      admin_message: item.admin_message || "",
      client_message: item.client_message || "",
    });
    clearMessages();
  }

  function resetInterviewForm() {
    setEditingInterviewId(null);
    setInterviewForm(EMPTY_INTERVIEW);
  }

  async function saveInterview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!interviewApplicationId) return setError("Select an applicant for this interview.");
    if (!interviewForm.scheduled_at) return setError("Choose an interview date and time.");

    const scheduledAt = new Date(interviewForm.scheduled_at);
    if (Number.isNaN(scheduledAt.getTime())) return setError("Enter a valid interview date.");

    const duration = Number(interviewForm.duration_minutes);
    if (!Number.isInteger(duration) || duration < 10 || duration > 180) {
      return setError("Interview duration must be between 10 and 180 minutes.");
    }

    const payload = {
      application_id: interviewApplicationId,
      scheduled_at: scheduledAt.toISOString(),
      duration_minutes: duration,
      meeting_url: interviewForm.meeting_url.trim() || null,
      meeting_platform: interviewForm.meeting_platform.trim() || "Google Meet",
      admin_message: interviewForm.admin_message.trim() || null,
      client_message: interviewForm.client_message.trim() || null,
      status: "scheduled",
      updated_at: new Date().toISOString(),
    };

    setLoading(true);

    try {
      const result = editingInterviewId
        ? await supabase.from("training_interviews").update(payload).eq("id", editingInterviewId)
        : await supabase.from("training_interviews").insert(payload);

      if (result.error) return setError(result.error.message);

      const applicant = trainingApplications.find((a) => a.id === interviewApplicationId);

      if (applicant && applicant.status !== "accepted" && applicant.status !== "rejected") {
        const { error: statusError } = await supabase.from("training_applications")
          .update({ status: "interview_scheduled" })
          .eq("id", applicant.id);

        if (statusError) {
          setError(`Interview saved, but application status could not be updated: ${statusError.message}`);
        }
      }

      resetInterviewForm();
      setNotice(editingInterviewId ? "Interview updated." : "Interview scheduled.");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save interview.");
    } finally {
      setLoading(false);
    }
  }

  async function updateInterviewStatus(item: TrainingInterview, status: string) {
    clearMessages();

    const { error: updateError } = await supabase.from("training_interviews")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", item.id);

    if (updateError) return setError(updateError.message);

    setNotice(`Interview marked as ${statusLabel(status)}.`);
    await loadDashboard();
  }

  async function deleteInterview(item: TrainingInterview) {
    if (!window.confirm("Delete this interview record?")) return;
    clearMessages();

    const { error: deleteError } = await supabase.from("training_interviews").delete().eq("id", item.id);
    if (deleteError) return setError(deleteError.message);

    setNotice("Interview record deleted.");
    await loadDashboard();
  }

  const pendingAppointments = appointments.filter((item) => item.status === "pending");
  const submittedApplications = trainingApplications.filter((a) => a.status === "submitted").length;
  const underReviewApplications = trainingApplications.filter((a) => a.status === "under_review").length;
  const acceptedApplications = trainingApplications.filter((a) => a.status === "accepted").length;
  const enrolledApplications = trainingApplications.filter((a) => !!a.enrolled_at).length;

  const filteredApplications = trainingApplications.filter((item) => {
    const search = applicationSearch.trim().toLowerCase();
    const matchesSearch = !search || [
      item.full_name, item.email, item.application_number, item.phone,
      item.country, programName(item.programme_id),
    ].some((value) => (value || "").toLowerCase().includes(search));

    const matchesFilter =
      applicationFilter === "all" ||
      (applicationFilter === "enrolled" ? !!item.enrolled_at : item.status === applicationFilter);

    return matchesSearch && matchesFilter;
  });

  const selectedApplicant = trainingApplications.find((a) => a.id === selectedApplication);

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
          <button type="submit" disabled={sendingLink} className={`${primary} mt-5 w-full}`}>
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
    ["appointments", "Appointments / Bookings"],
    ["enquiries", "Project enquiries"],
    ["projects", "Portfolio projects"],
    ["testimonials", "Video testimonials"],
    ["reviews", "Client reviews"],
    ["news", "News & updates"],
    ["services", "Services & pricing"],
    ["trainings", "Trainings / Academy"],
  ];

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
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex items-center justify-between gap-2 rounded-xl px-4 py-3 text-left text-sm ${
                tab === key ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-white/5"
              }`}
            >
              <span>{label}</span>
              {key === "appointments" && pendingAppointments.length > 0 && (
                <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">{pendingAppointments.length}</span>
              )}
              {key === "trainings" && submittedApplications > 0 && (
                <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">{submittedApplications}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="mt-7 border-t border-white/10 pt-5 md:mt-12">
          <p className="break-all text-xs text-slate-400">{userEmail}</p>
          <button type="button" onClick={logout} className={`${danger} mt-4 w-full`}>Sign out</button>
          <a href="/" className="mt-5 block text-sm text-blue-300">View website ↗</a>
        </div>
      </aside>

      <section className="min-w-0 flex-1 p-5 md:p-10">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[.25em] text-blue-400">MOSCO DEVELOPER / CONTROL CENTER</p>
            <h1 className="mt-2 text-3xl font-bold md:text-4xl">{nav.find(([key]) => key === tab)?.[1]}</h1>
          </div>
          <button type="button" onClick={loadDashboard} className={secondary}>↻ Refresh</button>
        </header>

        {error && <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">{error}</div>}
        {notice && <div className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">{notice}</div>}
        {loading && <p className="mb-5 text-sm text-slate-400">Loading / saving...</p>}

        {tab === "overview" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Appointments", appointments.length],
                ["Pending bookings", pendingAppointments.length],
                ["Project requests", enquiries.length],
                ["New requests", enquiries.filter((i) => i.status === "pending" || i.status === "new").length],
                ["Portfolio projects", projects.length],
                ["Published news", news.filter((i) => i.published).length],
                ["Active services", services.filter((i) => i.active).length],
                ["Video testimonials", testimonials.length],
                ["Client reviews", reviews.length],
                ["Training applications", trainingApplications.length],
                ["New applications", submittedApplications],
                ["Enrolled learners", enrolledApplications],
              ].map(([label, value]) => (
                <div className={panel} key={String(label)}>
                  <p className="text-sm text-slate-400">{label}</p>
                  <p className="mt-3 text-4xl font-bold">{value}</p>
                </div>
              ))}
            </div>

            <div className={`${panel} mt-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold">Latest appointment requests</h2>
                <button type="button" onClick={() => setTab("appointments")} className={secondary}>Manage bookings →</button>
              </div>
              {appointments.slice(0, 5).map((item) => (
                <div key={item.id} className="flex flex-wrap justify-between gap-3 border-b border-white/10 py-4 last:border-0">
                  <div>
                    <p className="font-semibold">{item.full_name}</p>
                    <p className="text-sm text-slate-400">{meetingTypeLabel(item.meeting_type)} · {item.date} · {item.time}</p>
                  </div>
                  <span className="text-sm text-blue-300">{statusLabel(item.status)}</span>
                </div>
              ))}
              {appointments.length === 0 && <p className="mt-4 text-slate-400">No appointment bookings received yet.</p>}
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

            <div className={`${panel} mt-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold">Latest academy applications</h2>
                <button type="button" onClick={() => setTab("trainings")} className={secondary}>Manage academy →</button>
              </div>
              {trainingApplications.slice(0, 5).map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 py-4 last:border-0">
                  <div>
                    <p className="font-semibold">{item.full_name}</p>
                    <p className="text-sm text-slate-400">{item.application_number} · {programName(item.programme_id)}</p>
                  </div>
                  <span className="text-sm text-blue-300">{statusLabel(item.status)}</span>
                </div>
              ))}
              {trainingApplications.length === 0 && <p className="mt-4 text-slate-400">No training applications received yet.</p>}
            </div>
          </>
        )}

        {tab === "appointments" && (
          <>
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
              <div className={panel}><p className="text-sm text-slate-400">Total bookings</p><p className="mt-2 text-3xl font-bold">{appointments.length}</p></div>
              <div className={panel}><p className="text-sm text-slate-400">Awaiting confirmation</p><p className="mt-2 text-3xl font-bold text-yellow-300">{pendingAppointments.length}</p></div>
              <div className={panel}><p className="text-sm text-slate-400">Confirmed</p><p className="mt-2 text-3xl font-bold text-green-300">{appointments.filter((i) => i.status === "confirmed").length}</p></div>
            </div>

            <div className={panel}>
              <div className="mb-5">
                <h2 className="text-xl font-bold">About page appointment bookings</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">Review consultation, video call and chat requests. Bookings remain pending until you confirm them.</p>
              </div>

              {appointments.map((item) => (
                <article key={item.id} className="mb-5 rounded-xl border border-white/10 bg-[#07111f] p-5 last:mb-0">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="inline-block rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">{meetingTypeLabel(item.meeting_type)}</span>
                      <h3 className="mt-3 text-lg font-bold">{item.full_name}</h3>
                      <p className="mt-1 break-all text-sm text-slate-400">{item.email}</p>
                    </div>
                    <select aria-label={`Booking status for ${item.full_name}`} value={item.status} onChange={(e) => updateAppointmentStatus(item.id, e.target.value)} className={`${field} w-auto min-w-36`}>
                      {["pending", "confirmed", "completed", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                    <div className="rounded-lg bg-[#101e31] p-3"><p className="text-xs text-slate-500">Requested date</p><p className="mt-1 font-semibold">{item.date}</p></div>
                    <div className="rounded-lg bg-[#101e31] p-3"><p className="text-xs text-slate-500">Requested time</p><p className="mt-1 font-semibold">{item.time}</p></div>
                    <div className="rounded-lg bg-[#101e31] p-3"><p className="text-xs text-slate-500">Timezone</p><p className="mt-1 font-semibold">{item.timezone}</p></div>
                    <div className="rounded-lg bg-[#101e31] p-3"><p className="text-xs text-slate-500">WhatsApp</p><p className="mt-1 font-semibold">{item.whatsapp || "Not provided"}</p></div>
                  </div>

                  {item.subject && <div className="mt-4"><p className="text-xs uppercase tracking-wider text-slate-500">Subject</p><p className="mt-1 font-semibold">{item.subject}</p></div>}
                  {item.message && <div className="mt-4 rounded-xl bg-[#101e31] p-4"><p className="mb-2 text-xs uppercase tracking-wider text-slate-500">Additional details</p><p className="whitespace-pre-wrap text-sm leading-7 text-slate-200">{item.message}</p></div>}

                  <p className="mt-4 text-xs text-slate-500">Submitted: {formatDate(item.created_at)}</p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => updateAppointmentStatus(item.id, "confirmed")} className={primary}>Confirm booking</button>
                    <button type="button" onClick={() => rescheduleAppointment(item)} className={secondary}>Reschedule</button>
                    <button type="button" onClick={() => appointmentEmail(item)} className={secondary}>Email client ↗</button>
                    <button type="button" onClick={() => appointmentWhatsApp(item)} className={secondary}>WhatsApp client ↗</button>
                    <button type="button" onClick={() => updateAppointmentStatus(item.id, "completed")} className={secondary}>Mark completed</button>
                    <button type="button" onClick={() => updateAppointmentStatus(item.id, "cancelled")} className={danger}>Cancel booking</button>
                  </div>
                </article>
              ))}

              {appointments.length === 0 && <p className="py-8 text-center text-slate-400">No appointment bookings yet. New bookings from your About page will appear here.</p>}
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
                    {["pending", "reviewing", "accepted", "completed", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                  <p>Category: {item.project_type || "Not specified"}</p>
                  <p>WhatsApp: {item.whatsapp || "Not provided"}</p>
                  <p>Delivery: {item.delivery_date || "Not specified"}</p>
                  <p>Budget: {item.budget || "Not specified"}</p>
                  <p className="sm:col-span-2">Received: {formatDate(item.created_at)}</p>
                </div>

                <div className="mt-4 rounded-xl bg-[#101e31] p-4">
                  <p className="mb-2 text-xs uppercase tracking-wider text-slate-500">Project explanation</p>
                  <p className="whitespace-pre-wrap leading-7 text-slate-200">{item.project_description}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" onClick={() => emailReply(item)} className={primary}>Reply by email ↗</button>
                  <button type="button" onClick={() => whatsappReply(item)} className={secondary}>Reply on WhatsApp ↗</button>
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
                      <button type="button" onClick={() => toggleProject(item)} className={secondary}>{item.published ? "Hide project" : "Publish project"}</button>
                      <button type="button" onClick={() => deleteProject(item)} className={danger}>Delete</button>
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
              <p className="text-xs text-slate-500">Maximum video size: 100 MB. Uploaded videos remain hidden until published.</p>
            </form>

            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">Saved testimonials</h2>
              {testimonials.map((item) => (
                <div key={item.id} className="mb-6 border-b border-white/10 pb-6 last:mb-0 last:border-0">
                  <video src={item.video_url} controls preload="metadata" className="mb-3 max-h-72 w-full rounded-xl bg-black" />
                  <p className="font-semibold">{item.client_name}</p>
                  <p className="text-sm text-slate-400">{item.location}</p>
                  <p className="mt-1 text-xs text-blue-300">{item.published ? "Published" : "Hidden"}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => toggleTestimonial(item)} className={secondary}>{item.published ? "Hide" : "Publish"}</button>
                    <button type="button" onClick={() => deleteTestimonial(item)} className={danger}>Delete</button>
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
            {reviews.map((item) => {
              const rating = Math.min(5, Math.max(0, Number(item.rating) || 0));

              return (
                <div key={item.id} className="mb-5 flex flex-col gap-4 border-b border-white/10 pb-5 last:mb-0">
                  <div className="flex items-center gap-4">
                    {item.photo_url && <img src={item.photo_url} alt={item.client_name} className="h-16 w-16 rounded-full object-cover" />}
                    <div>
                      <strong>{item.client_name}</strong>
                      <p className="text-sm text-slate-400">{item.location}</p>
                      <span className="text-yellow-400">{"★".repeat(rating)}{"☆".repeat(5 - rating)}</span>
                      <p className="mt-1 text-xs text-blue-300">{item.approved ? "Published" : "Awaiting publication"}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={secondary} onClick={() => toggleReview(item)}>{item.approved ? "Hide review" : "Publish review"}</button>
                    <button type="button" className={danger} onClick={() => deleteReview(item.id)}>Delete</button>
                  </div>
                </div>
              );
            })}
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
                      <button type="button" onClick={() => editNews(item)} className={secondary}>Edit</button>
                      <button type="button" onClick={() => toggleNews(item)} className={secondary}>{item.published ? "Hide" : "Publish"}</button>
                      <button type="button" onClick={() => deleteNews(item)} className={danger}>Delete</button>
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
              <input placeholder="Optional price label" value={serviceForm.price_label} onChange={(e) => setServiceForm({ ...serviceForm, price_label: e.target.value })} className={field} />
              <input placeholder="Estimated delivery time (optional)" value={serviceForm.delivery_time} onChange={(e) => setServiceForm({ ...serviceForm, delivery_time: e.target.value })} className={field} />
              <input type="number" placeholder="Display order (0, 1, 2...)" value={serviceForm.sort_order} onChange={(e) => setServiceForm({ ...serviceForm, sort_order: e.target.value })} className={field} />
              <button type="submit" disabled={loading} className={primary}>{loading ? "Saving..." : editingServiceId ? "Save service changes" : "Add service"}</button>
            </form>

            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">Services and live prices</h2>
              {services.map((item) => (
                <article key={item.id} className="mb-5 border-b border-white/10 pb-5 last:mb-0 last:border-0">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-blue-300">{item.category}</p>
                    <h3 className="mt-1 text-lg font-bold">{item.title}</h3>
                    <p className="mt-2 text-sm text-slate-300">{item.description}</p>
                    {Array.isArray(item.features) && item.features.length > 0 && (
                      <ul className="mt-3 space-y-1 text-sm text-slate-400">
                        {item.features.map((f, idx) => <li key={`${item.id}-${idx}`}>✦ {f}</li>)}
                      </ul>
                    )}
                    <p className="mt-3 text-xl font-bold text-blue-300">{priceText(item)}<span className="text-xs font-normal text-slate-400"> USD</span></p>
                    {item.delivery_time && <p className="mt-1 text-xs text-slate-400">Delivery: {item.delivery_time}</p>}
                    <p className="mt-2 text-xs text-slate-400">{item.active ? "Visible on website" : "Hidden from website"}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => editService(item)} className={secondary}>Edit service / price</button>
                    <button type="button" onClick={() => toggleService(item)} className={secondary}>{item.active ? "Hide" : "Show"}</button>
                    <button type="button" onClick={() => deleteService(item)} className={danger}>Delete</button>
                  </div>
                </article>
              ))}
              {services.length === 0 && <p className="text-slate-400">No services created yet.</p>}
            </div>
          </>
        )}
        
        {tab === "payments" && (
  <PaymentManagement
    adminId={auth.id}
    appointments={db.appts}
    enquiries={db.enq}
    applications={db.apps}
    services={db.srvs}
  />
)}

        {tab === "trainings" && (
          <div className="space-y-7">
            {/* Academy overview */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Applications", trainingApplications.length],
                ["New submissions", submittedApplications],
                ["Under review", underReviewApplications],
                ["Accepted", acceptedApplications],
                ["Enrolled learners", enrolledApplications],
                ["Programmes", trainingPrograms.length],
                ["Active programmes", trainingPrograms.filter((p) => p.active).length],
                ["Interviews", trainingInterviews.length],
              ].map(([label, value]) => (
                <div key={String(label)} className={panel}>
                  <p className="text-sm text-slate-400">{label}</p>
                  <p className="mt-3 text-3xl font-bold">{value}</p>
                </div>
              ))}
            </div>

            {/* Applications */}
            <div className={panel}>
              <div className="mb-5">
                <h2 className="text-xl font-bold">Training applications</h2>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Review applications submitted through your public Training / Academy form.
                  Open an application to review the applicant, save internal notes, send a response,
                  update the application status or mark an accepted applicant as enrolled.
                </p>
              </div>

              <div className="mb-5 grid gap-3 md:grid-cols-[1fr_220px]">
                <input
                  value={applicationSearch}
                  onChange={(e) => setApplicationSearch(e.target.value)}
                  placeholder="Search name, email, application number or programme..."
                  className={field}
                />
                <select value={applicationFilter} onChange={(e) => setApplicationFilter(e.target.value)} className={field}>
                  <option value="all">All applications</option>
                  <option value="submitted">Submitted</option>
                  <option value="under_review">Under review</option>
                  <option value="interview_scheduled">Interview scheduled</option>
                  <option value="accepted">Accepted</option>
                  <option value="waitlisted">Waitlisted</option>
                  <option value="rejected">Rejected</option>
                  <option value="withdrawn">Withdrawn</option>
                  <option value="enrolled">Enrolled</option>
                </select>
              </div>

              <div className="space-y-3">
                {filteredApplications.map((item) => (
                  <article key={item.id} className="rounded-xl border border-white/10 bg-[#07111f] p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold tracking-wide text-blue-300">{item.application_number}</p>
                        <h3 className="mt-1 text-lg font-bold">{item.full_name}</h3>
                        <p className="mt-1 break-all text-sm text-slate-400">{item.email} · {item.phone}</p>
                        <p className="mt-1 text-sm text-slate-400">{programName(item.programme_id)}</p>
                        <p className="mt-1 text-xs text-slate-500">Submitted: {formatDate(item.submitted_at)}</p>
                      </div>
                      <div className="flex flex-col items-start gap-2">
                        <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300">{statusLabel(item.status)}</span>
                        {item.enrolled_at && <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-300">Enrolled</span>}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button type="button" className={primary} onClick={() => openApplication(item)}>Review application</button>
                      <select
                        aria-label={`Application status for ${item.full_name}`}
                        value={item.status}
                        onChange={(e) => changeApplicationStatus(item, e.target.value)}
                        className={`${field} w-auto`}
                      >
                        {APPLICATION_STATUSES.map((status) => (
                          <option key={status} value={status}>{statusLabel(status)}</option>
                        ))}
                      </select>
                      {item.status === "accepted" && !item.enrolled_at && (
                        <button type="button" className={secondary} onClick={() => markApplicationEnrolled(item)}>Mark enrolled</button>
                      )}
                    </div>
                  </article>
                ))}

                {filteredApplications.length === 0 && (
                  <p className="py-8 text-center text-slate-400">No applications match this search or status.</p>
                )}
              </div>
            </div>

            {/* Selected application detail */}
            {selectedApplicant && (
              <div className={`${panel} border-blue-500/30`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-blue-300">{selectedApplicant.application_number}</p>
                    <h2 className="mt-1 text-2xl font-bold">{selectedApplicant.full_name}</h2>
                    <p className="mt-1 text-sm text-slate-400">{programName(selectedApplicant.programme_id)}</p>
                  </div>
                  <button type="button" className={secondary} onClick={() => setSelectedApplication(null)}>Close details</button>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    ["Email", selectedApplicant.email],
                    ["Phone", selectedApplicant.phone],
                    ["WhatsApp", selectedApplicant.whatsapp || "Not provided"],
                    ["Country", selectedApplicant.country],
                    ["City", selectedApplicant.city || "Not provided"],
                    ["Education", selectedApplicant.education_level],
                    ["Occupation", selectedApplicant.current_occupation || "Not provided"],
                    ["Experience", selectedApplicant.experience_level],
                    ["Availability", selectedApplicant.weekly_availability],
                    ["Preferred schedule", selectedApplicant.preferred_schedule],
                    ["Interview preference", selectedApplicant.interview_preference],
                    ["Timezone", selectedApplicant.timezone || "Not provided"],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-[#07111f] p-3">
                      <p className="text-xs text-slate-500">{label}</p>
                      <p className="mt-1 break-words text-sm font-medium">{value}</p>
                    </div>
                  ))}
                </div>

                {selectedApplicant.portfolio_url && (
                  <p className="mt-4 text-sm">
                    Portfolio: <a href={selectedApplicant.portfolio_url} target="_blank" rel="noreferrer" className="text-blue-300 underline">Open portfolio ↗</a>
                  </p>
                )}

                <div className="mt-5 space-y-4">
                  <div className="rounded-xl bg-[#07111f] p-4">
                    <p className="text-xs uppercase tracking-wider text-slate-500">Previous experience</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7">{selectedApplicant.previous_experience || "Not provided"}</p>
                  </div>
                  <div className="rounded-xl bg-[#07111f] p-4">
                    <p className="text-xs uppercase tracking-wider text-slate-500">Learning goals</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7">{selectedApplicant.learning_goals}</p>
                  </div>
                  <div className="rounded-xl bg-[#07111f] p-4">
                    <p className="text-xs uppercase tracking-wider text-slate-500">Motivation</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7">{selectedApplicant.motivation}</p>
                  </div>
                  {selectedApplicant.answers && Object.keys(selectedApplicant.answers).length > 0 && (
                    <div className="rounded-xl bg-[#07111f] p-4">
                      <p className="text-xs uppercase tracking-wider text-slate-500">Additional answers</p>
                      <pre className="mt-2 whitespace-pre-wrap break-words text-xs leading-6 text-slate-300">
                        {JSON.stringify(selectedApplicant.answers, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>

                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">Response to applicant</label>
                    <textarea
                      rows={6}
                      value={applicationResponse}
                      onChange={(e) => setApplicationResponse(e.target.value)}
                      placeholder="Write the response that should be sent to the applicant..."
                      className={field}
                    />
                    <p className="mt-2 text-xs text-slate-500">
                      Saving a response updates the application record. Your configured database email trigger queues applicant notifications; delivery depends on your email worker.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">Private admin notes</label>
                    <textarea
                      rows={6}
                      value={applicationNotes}
                      onChange={(e) => setApplicationNotes(e.target.value)}
                      placeholder="Internal notes for the MOSCO team. These are not the applicant response."
                      className={field}
                    />
                    <p className="mt-2 text-xs text-slate-500">Internal notes are stored separately from the response sent to the applicant.</p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className={primary} onClick={() => saveApplicationReview(selectedApplicant)}>Save response and notes</button>
                  <button type="button" className={secondary} onClick={() => changeApplicationStatus(selectedApplicant, "under_review")}>Move to review</button>
                  <button type="button" className={secondary} onClick={() => changeApplicationStatus(selectedApplicant, "accepted")}>Accept applicant</button>
                  <button type="button" className={danger} onClick={() => changeApplicationStatus(selectedApplicant, "rejected")}>Reject applicant</button>
                </div>

                <div className="mt-6 border-t border-white/10 pt-6">
                  <h3 className="text-lg font-bold">Applicant interviews</h3>
                  <p className="mt-1 text-sm text-slate-400">Schedule, update or record the result of this applicant's interview.</p>

                  <div className="mt-4 space-y-3">
                    {trainingInterviews.filter((i) => i.application_id === selectedApplicant.id).map((item) => (
                      <div key={item.id} className="rounded-xl bg-[#07111f] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold">{formatDate(item.scheduled_at)}</p>
                            <p className="mt-1 text-sm text-slate-400">{item.duration_minutes} minutes · {item.meeting_platform}</p>
                            <p className="mt-1 text-xs text-blue-300">{statusLabel(item.status)}</p>
                          </div>
                          <select value={item.status} onChange={(e) => updateInterviewStatus(item, e.target.value)} className={`${field} w-auto`}>
                            {INTERVIEW_STATUSES.map((status) => <option key={status} value={status}>{statusLabel(status)}</option>)}
                          </select>
                        </div>

                        {item.meeting_url && <a href={item.meeting_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-blue-300 underline">Open meeting link ↗</a>}
                        {item.client_message && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">Applicant message: {item.client_message}</p>}
                        {item.admin_message && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-400">Admin message: {item.admin_message}</p>}

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button type="button" className={secondary} onClick={() => editInterview(item)}>Edit / reschedule</button>
                          <button type="button" className={danger} onClick={() => deleteInterview(item)}>Delete interview</button>
                        </div>
                      </div>
                    ))}

                    {trainingInterviews.filter((i) => i.application_id === selectedApplicant.id).length === 0 && (
                      <p className="text-sm text-slate-400">No interview has been scheduled for this applicant yet.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Interview scheduler */}
            <div className={panel}>
              <div className="mb-5">
                <h2 className="text-xl font-bold">{editingInterviewId ? "Edit / reschedule interview" : "Schedule an interview"}</h2>
                <p className="mt-1 text-sm text-slate-400">Create an interview appointment for an applicant. The interview email trigger is configured in your database.</p>
              </div>

              <form onSubmit={saveInterview} className="space-y-4">
                <select
                  value={interviewApplicationId}
                  onChange={(e) => setInterviewApplicationId(e.target.value)}
                  required
                  className={field}
                >
                  <option value="">Select applicant</option>
                  {trainingApplications.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.application_number} — {item.full_name}
                    </option>
                  ))}
                </select>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-slate-300">Interview date and time</label>
                    <input type="datetime-local" required value={interviewForm.scheduled_at} onChange={(e) => setInterviewForm({ ...interviewForm, scheduled_at: e.target.value })} className={field} />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm text-slate-300">Duration (minutes)</label>
                    <input type="number" min="10" max="180" step="5" required value={interviewForm.duration_minutes} onChange={(e) => setInterviewForm({ ...interviewForm, duration_minutes: e.target.value })} className={field} />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <select value={interviewForm.meeting_platform} onChange={(e) => setInterviewForm({ ...interviewForm, meeting_platform: e.target.value })} className={field}>
                    <option>Google Meet</option>
                    <option>Zoom</option>
                    <option>Microsoft Teams</option>
                    <option>WhatsApp</option>
                    <option>Phone call</option>
                    <option>Other</option>
                  </select>
                  <input type="url" placeholder="Meeting URL (optional)" value={interviewForm.meeting_url} onChange={(e) => setInterviewForm({ ...interviewForm, meeting_url: e.target.value })} className={field} />
                </div>

                <textarea rows={3} placeholder="Internal interview message (optional)" value={interviewForm.admin_message} onChange={(e) => setInterviewForm({ ...interviewForm, admin_message: e.target.value })} className={field} />
                <textarea rows={3} placeholder="Message to applicant included in interview notification (optional)" value={interviewForm.client_message} onChange={(e) => setInterviewForm({ ...interviewForm, client_message: e.target.value })} className={field} />

                <div className="flex flex-wrap gap-2">
                  <button type="submit" disabled={loading} className={primary}>{loading ? "Saving..." : editingInterviewId ? "Save interview changes" : "Schedule interview"}</button>
                  {editingInterviewId && <button type="button" className={secondary} onClick={resetInterviewForm}>Cancel editing</button>}
                </div>
              </form>
            </div>

            {/* Interview list */}
            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">All academy interviews</h2>
              {trainingInterviews.map((item) => {
                const applicant = trainingApplications.find((a) => a.id === item.application_id);

                return (
                  <div key={item.id} className="mb-4 rounded-xl border border-white/10 bg-[#07111f] p-4 last:mb-0">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{applicant?.full_name || "Applicant record unavailable"}</p>
                        <p className="mt-1 text-sm text-slate-400">{applicant?.application_number || item.application_id}</p>
                        <p className="mt-2 text-sm">{formatDate(item.scheduled_at)}</p>
                        <p className="mt-1 text-xs text-slate-400">{item.duration_minutes} minutes · {item.meeting_platform}</p>
                      </div>
                      <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300">{statusLabel(item.status)}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" className={secondary} onClick={() => {
                        if (applicant) openApplication(applicant);
                        editInterview(item);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}>View applicant / edit</button>
                      {item.meeting_url && <a href={item.meeting_url} target="_blank" rel="noreferrer" className={secondary}>Open meeting ↗</a>}
                    </div>
                  </div>
                );
              })}
              {trainingInterviews.length === 0 && <p className="text-slate-400">No academy interviews scheduled yet.</p>}
            </div>

            {/* Programmes manager */}
            <div className={panel}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{editingProgramId ? "Edit training programme" : "Create a training programme"}</h2>
                  <p className="mt-1 text-sm text-slate-400">Active programmes are available on the public application form.</p>
                </div>
                {editingProgramId && <button type="button" className={secondary} onClick={resetProgramForm}>Cancel editing</button>}
              </div>

              <form onSubmit={saveProgram} className="space-y-4">
                <input required maxLength={160} placeholder="Programme title" value={programForm.title} onChange={(e) => setProgramForm({ ...programForm, title: e.target.value })} className={field} />
                <textarea required rows={2} placeholder="Short description (for programme cards)" value={programForm.short_description} onChange={(e) => setProgramForm({ ...programForm, short_description: e.target.value })} className={field} />
                <textarea required rows={6} placeholder="Full programme description" value={programForm.description} onChange={(e) => setProgramForm({ ...programForm, description: e.target.value })} className={field} />

                <div className="grid gap-4 sm:grid-cols-2">
                  <input placeholder="Duration (e.g. 12 weeks)" value={programForm.duration} onChange={(e) => setProgramForm({ ...programForm, duration: e.target.value })} className={field} />
                  <select value={programForm.level} onChange={(e) => setProgramForm({ ...programForm, level: e.target.value })} className={field}>
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                    <option>All levels</option>
                  </select>
                  <select value={programForm.learning_format} onChange={(e) => setProgramForm({ ...programForm, learning_format: e.target.value })} className={field}>
                    <option>Online</option>
                    <option>In-person</option>
                    <option>Hybrid</option>
                    <option>Self-paced</option>
                  </select>
                  <input type="number" placeholder="Display order" value={programForm.sort_order} onChange={(e) => setProgramForm({ ...programForm, sort_order: e.target.value })} className={field} />
                </div>

                <textarea rows={2} placeholder="Prerequisites (optional)" value={programForm.prerequisites} onChange={(e) => setProgramForm({ ...programForm, prerequisites: e.target.value })} className={field} />
                <textarea rows={5} placeholder={"Syllabus — one topic per line\nIntroduction to programming\nFrontend development\nBackend development"} value={programForm.syllabus} onChange={(e) => setProgramForm({ ...programForm, syllabus: e.target.value })} className={field} />

                <button type="submit" disabled={loading} className={primary}>
                  {loading ? "Saving..." : editingProgramId ? "Save programme changes" : "Create programme"}
                </button>
              </form>
            </div>

            <div className={panel}>
              <h2 className="mb-5 text-xl font-bold">Training programme library</h2>

              {trainingPrograms.map((item) => (
                <article key={item.id} className="mb-5 rounded-xl border border-white/10 bg-[#07111f] p-5 last:mb-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold">{item.title}</h3>
                      <p className="mt-1 text-sm text-slate-400">{item.duration} · {item.level} · {item.learning_format}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs ${item.active ? "bg-green-500/10 text-green-300" : "bg-slate-500/10 text-slate-400"}`}>
                      {item.active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-300">{item.short_description}</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-400">{item.description}</p>

                  {item.prerequisites && <p className="mt-3 text-sm text-slate-400">Prerequisites: {item.prerequisites}</p>}

                  {Array.isArray(item.syllabus) && item.syllabus.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs uppercase tracking-wider text-slate-500">Syllabus</p>
                      <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                        {item.syllabus.map((topic, index) => <li key={`${item.id}-${index}`} className="text-sm text-slate-300">• {topic}</li>)}
                      </ul>
                    </div>
                  )}

                  <p className="mt-3 text-xs text-slate-500">
                    {trainingApplications.filter((a) => a.programme_id === item.id).length} application(s)
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" className={secondary} onClick={() => editProgram(item)}>Edit programme</button>
                    <button type="button" className={secondary} onClick={() => toggleProgram(item)}>{item.active ? "Deactivate" : "Activate"}</button>
                    <button type="button" className={danger} onClick={() => deleteProgram(item)}>Delete</button>
                  </div>
                </article>
              ))}

              {trainingPrograms.length === 0 && <p className="text-slate-400">No training programmes created yet.</p>}
            </div>
          </div>
        )}
      </section>
      
      </main>
  );
  }
