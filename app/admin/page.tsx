"use client";

import PaymentManagement from "./payment-management";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { supabase } from "../../lib/supabase-browser";

type Tab =
  | "overview"
  | "appointments"
  | "enquiries"
  | "projects"
  | "testimonials"
  | "reviews"
  | "news"
  | "services"
  | "trainings"
  | "payments";

type Appointment = {
  id: string;
  full_name: string;
  email: string;
  whatsapp: string | null;
  meeting_type: string;
  date: string;
  time: string;
  timezone: string;
  subject: string | null;
  message: string | null;
  status: string;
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

type TrainingProgram = {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  description: string;
  duration: string;
  level: string;
  learning_format: string;
  prerequisites: string | null;
  syllabus: string[];
  active: boolean;
  sort_order: number;
  created_at: string;
};

type TrainingApplication = {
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
  answers: Record<string, unknown>;
  status: string;
  admin_notes: string | null;
  admin_response: string | null;
  submitted_at: string;
  enrolled_at: string | null;
};

type TrainingInterview = {
  id: string;
  application_id: string;
  scheduled_at: string;
  duration_minutes: number;
  meeting_url: string | null;
  meeting_platform: string;
  status: string;
  admin_message: string | null;
  client_message: string | null;
  created_at: string;
};

const ADMIN_EMAIL = "developer.mosco.dev@gmail.com";

const EMPTY_NEWS = {
  title: "",
  excerpt: "",
  content: "",
};

const EMPTY_SERVICE = {
  title: "",
  category: "Development Work" as Service["category"],
  description: "",
  features: "",
  price_type: "quote" as Service["price_type"],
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

const EMPTY_PROGRAM = {
  title: "",
  short_description: "",
  description: "",
  duration: "To be announced",
  level: "Beginner",
  learning_format: "Online",
  prerequisites: "",
  syllabus: "",
  sort_order: "0",
};

const EMPTY_INTERVIEW = {
  scheduled_at: "",
  duration_minutes: "30",
  meeting_url: "",
  meeting_platform: "Google Meet",
  admin_message: "",
  client_message: "",
};

const APPLICATION_STATUSES = [
  "submitted",
  "under_review",
  "interview_scheduled",
  "accepted",
  "waitlisted",
  "rejected",
  "withdrawn",
];

const INTERVIEW_STATUSES = [
  "scheduled",
  "rescheduled",
  "completed",
  "cancelled",
  "no_show",
];

const makeSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString();
};

const statusLabel = (value: string) =>
  value.replaceAll("_", " ");

const meetingTypeLabel = (value: string) =>
  (
    {
      consultation: "Consultation",
      video_call: "Video call",
      chat: "Chat",
    } as Record<string, string>
  )[value] || value.replaceAll("_", " ");

const toLocalDateTime = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
      )
        .toISOString()
        .slice(0, 16);
};

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

function StatusBadge({ value }: { value: string }) {
  const normalized = value.toLowerCase();

  let color = "border-slate-500/20 bg-slate-500/10 text-slate-300";

  if (
    ["confirmed", "completed", "accepted", "paid", "published", "active"].includes(
      normalized
    )
  ) {
    color = "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";
  } else if (
    ["pending", "submitted", "under_review", "processing", "scheduled"].includes(
      normalized
    )
  ) {
    color = "border-amber-400/20 bg-amber-400/10 text-amber-300";
  } else if (
    ["rejected", "cancelled", "withdrawn", "hidden", "inactive"].includes(
      normalized
    )
  ) {
    color = "border-rose-400/20 bg-rose-400/10 text-rose-300";
  }

  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize",
        color
      )}
    >
      {statusLabel(value)}
    </span>
  );
}

function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-white md:text-xl">
          {title}
        </h2>
        {description && (
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 px-5 py-12 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-xl text-slate-400">
        —
      </div>
      <p className="mt-4 font-semibold text-slate-200">{title}</p>
      {description && (
        <p className="mt-2 text-sm text-slate-500">{description}</p>
      )}
    </div>
  );
}

function SearchBox({
  value,
  onChange,
  placeholder = "Search records...",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
        ⌕
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-white/10 bg-[#081525] py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500"
      />
    </div>
  );
}

function Pagination({
  page,
  total,
  pageSize,
  onPageChange,
}: {
  page: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
      <p className="text-xs text-slate-500">
        {total === 0
          ? "No records"
          : `Showing ${Math.min((page - 1) * pageSize + 1, total)}–${Math.min(
              page * pageSize,
              total
            )} of ${total}`}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 disabled:opacity-30"
        >
          Previous
        </button>
        <span className="min-w-16 text-center text-xs text-slate-400">
          {page} / {pages}
        </span>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 disabled:opacity-30"
        >
          Next
        </button>
      </div>
    </div>
  );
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
  const [trainingPrograms, setTrainingPrograms] = useState<TrainingProgram[]>([]);
  const [trainingApplications, setTrainingApplications] = useState<TrainingApplication[]>([]);
  const [trainingInterviews, setTrainingInterviews] = useState<TrainingInterview[]>([]);

  const [globalSearch, setGlobalSearch] = useState("");
  const [recordPage, setRecordPage] = useState(1);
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

  const panel =
    "rounded-2xl border border-white/[0.08] bg-[#101e31] p-5 shadow-[0_12px_35px_rgba(0,0,0,0.12)] md:p-6";

  const field =
    "w-full rounded-xl border border-white/10 bg-[#081525] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10";

  const primary =
    "inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50";

  const secondary =
    "inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-blue-400/50 hover:bg-blue-500/10 hover:text-white";

  const danger =
    "inline-flex items-center justify-center rounded-xl border border-rose-500/20 px-4 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/10";

  const clearMessages = () => {
    setError("");
    setNotice("");
  };

  const resetPage = () => setRecordPage(1);

  const changeTab = (next: Tab) => {
    setTab(next);
    setGlobalSearch("");
    resetPage();
    clearMessages();
  };

  // Authentication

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
        setError("This email is not authorized to access the admin dashboard.");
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

      const normalizedEmail = session?.user.email?.toLowerCase() || "";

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
      setNotice("Secure sign-in link sent. Check your email inbox and spam folder.");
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

  // Dashboard data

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
        tp,
        ta,
        ti,
      ] = await Promise.all([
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

      const firstError = [
        a.error,
        e.error,
        p.error,
        t.error,
        r.error,
        n.error,
        s.error,
        tp.error,
        ta.error,
        ti.error,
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
      setTrainingPrograms((tp.data || []) as TrainingProgram[]);
      setTrainingApplications((ta.data || []) as TrainingApplication[]);
      setTrainingInterviews((ti.data || []) as TrainingInterview[]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, [adminId]);

  useEffect(() => {
    if (adminId) loadDashboard();
  }, [adminId, loadDashboard]);

  // Database helpers

  const mutateRow = async (
    table: string,
    id: string,
    data: Record<string, unknown>,
    message: string
  ) => {
    clearMessages();

    const { error: updateError } = await supabase
      .from(table)
      .update(data)
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice(message);
    await loadDashboard();
  };

  const deleteRow = async (
    table: string,
    id: string,
    confirmation: string,
    message: string,
    onSuccess?: () => void
  ) => {
    if (!window.confirm(confirmation)) return;

    clearMessages();

    const { error: deleteError } = await supabase
      .from(table)
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    onSuccess?.();
    setNotice(message);
    await loadDashboard();
  };

  // Appointments

  const updateAppointmentStatus = (id: string, status: string) =>
    mutateRow(
      "meeting_bookings",
      id,
      { status },
      `Appointment marked as ${statusLabel(status)}.`
    );

  function appointmentEmail(item: Appointment) {
    const subject = encodeURIComponent(
      `Re: ${item.subject || meetingTypeLabel(item.meeting_type)} — MOSCO Developer`
    );

    const body = encodeURIComponent(
      `Hello ${item.full_name},\n\nThank you for booking a ${meetingTypeLabel(
        item.meeting_type
      ).toLowerCase()} with MOSCO Developer.\n\nYour requested appointment is:\nDate: ${
        item.date
      }\nTime: ${item.time}\nTimezone: ${
        item.timezone
      }\n\nI will be in touch regarding your booking.\n\nRegards,\nMOSCO Developer`
    );

    window.location.href = `mailto:${item.email}?subject=${subject}&body=${body}`;
  }

  function appointmentWhatsApp(item: Appointment) {
    const number = (item.whatsapp || "").replace(/\D/g, "");

    if (!number) {
      setError("This client did not provide a WhatsApp number.");
      return;
    }

    const message = encodeURIComponent(
      `Hello ${item.full_name}, this is MOSCO Developer. I received your ${meetingTypeLabel(
        item.meeting_type
      ).toLowerCase()} booking request for ${item.date} at ${item.time} (${
        item.timezone
      }). I would like to discuss your appointment.`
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

    await mutateRow(
      "meeting_bookings",
      item.id,
      {
        date: nextDate.trim(),
        time: nextTime.trim(),
        timezone: nextTimezone.trim(),
      },
      "Appointment rescheduled successfully."
    );
  }

  // Enquiries

  const updateEnquiry = (id: string, status: string) =>
    mutateRow(
      "project_enquiries",
      id,
      { status },
      "Project request status updated."
    );

  function emailReply(item: Enquiry) {
    const subject = encodeURIComponent(
      `Re: ${item.project_title} — MOSCO Developer`
    );

    const body = encodeURIComponent(
      `Hello ${item.client_name},\n\nThank you for submitting your project request to MOSCO Developer.\n\nI have reviewed your request and would like to discuss the next steps with you.\n\nRegards,\nMOSCO Developer`
    );

    window.location.href = `mailto:${item.email}?subject=${subject}&body=${body}`;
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

  // Projects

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
      const path = `${adminId}/${Date.now()}.${
        projectPhoto.name.split(".").pop()?.toLowerCase() || "jpg"
      }`;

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
      setError(err instanceof Error ? err.message : "Unable to upload project.");
    } finally {
      setLoading(false);
    }
  }

  const toggleProject = (item: Project) =>
    mutateRow(
      "portfolio_projects",
      item.id,
      { published: !item.published },
      item.published ? "Project hidden." : "Project published."
    );

  const deleteProject = (item: Project) =>
    deleteRow(
      "portfolio_projects",
      item.id,
      `Delete "${item.title}"?`,
      "Project deleted."
    );

  // Testimonials and reviews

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
      const path = `${adminId}/${Date.now()}.${
        videoFile.name.split(".").pop()?.toLowerCase() || "mp4"
      }`;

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
        await supabase.storage.from("client-testimonials").remove([path]);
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

  const toggleTestimonial = (item: Testimonial) =>
    mutateRow(
      "video_testimonials",
      item.id,
      { published: !item.published },
      item.published ? "Testimonial hidden." : "Testimonial published."
    );

  const deleteTestimonial = (item: Testimonial) =>
    deleteRow(
      "video_testimonials",
      item.id,
      "Delete this video testimonial?",
      "Testimonial deleted."
    );

  const toggleReview = (item: Review) =>
    mutateRow(
      "client_reviews",
      item.id,
      { approved: !item.approved },
      item.approved ? "Review hidden." : "Review published."
    );

  const deleteReview = (id: string) =>
    deleteRow(
      "client_reviews",
      id,
      "Delete this client review?",
      "Client review deleted."
    );

  // News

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

  const resetNewsForm = () => {
    setEditingNewsId(null);
    setNewsForm(EMPTY_NEWS);
    setNewsPhoto(null);
  };

  async function saveNews(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!newsForm.title.trim() || !newsForm.content.trim()) {
      setError("News title and full details are required.");
      return;
    }

    if (!makeSlug(newsForm.title)) {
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
        const path = `${adminId}/${Date.now()}.${
          newsPhoto.name.split(".").pop()?.toLowerCase() || "jpg"
        }`;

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

      if (thumbnailUrl) payload.thumbnail_url = thumbnailUrl;

      const currentEditingId = editingNewsId;

      const result = currentEditingId
        ? await supabase
            .from("site_news")
            .update(payload)
            .eq("id", currentEditingId)
        : await supabase.from("site_news").insert({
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
      setError(err instanceof Error ? err.message : "Unable to save news post.");
    } finally {
      setLoading(false);
    }
  }

  const toggleNews = (item: NewsItem) => {
    const next = !item.published;

    mutateRow(
      "site_news",
      item.id,
      {
        published: next,
        published_at: next ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      },
      next
        ? "News published on your website."
        : "News hidden from the website."
    );
  };

  const deleteNews = (item: NewsItem) =>
    deleteRow(
      "site_news",
      item.id,
      `Delete "${item.title}"?`,
      "News post deleted.",
      () => {
        if (editingNewsId === item.id) resetNewsForm();
      }
    );

  // Services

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

  const resetServiceForm = () => {
    setEditingServiceId(null);
    setServiceForm(EMPTY_SERVICE);
  };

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

    const payload = {
      title: serviceForm.title.trim(),
      slug,
      category: serviceForm.category,
      description: serviceForm.description.trim(),
      features: serviceForm.features
        .split("\n")
        .map((value) => value.trim())
        .filter(Boolean),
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
        : await supabase.from("developer_services").insert(payload);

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
      setError(err instanceof Error ? err.message : "Unable to save service.");
    } finally {
      setLoading(false);
    }
  }

  const toggleService = (item: Service) =>
    mutateRow(
      "developer_services",
      item.id,
      {
        active: !item.active,
        updated_at: new Date().toISOString(),
      },
      item.active
        ? "Service hidden from the website."
        : "Service is now visible."
    );

  const deleteService = (item: Service) =>
    deleteRow(
      "developer_services",
      item.id,
      `Delete "${item.title}"?`,
      "Service deleted.",
      () => {
        if (editingServiceId === item.id) resetServiceForm();
      }
    );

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

  // Training applications

  const programName = (programId: string) =>
    trainingPrograms.find((program) => program.id === programId)?.title ||
    "Programme unavailable";

  function openApplication(item: TrainingApplication) {
    setSelectedApplication(item.id);
    setApplicationResponse(item.admin_response || "");
    setApplicationNotes(item.admin_notes || "");
    setInterviewApplicationId(item.id);
    setInterviewForm(EMPTY_INTERVIEW);
    setEditingInterviewId(null);
  }

  const saveApplicationReview = (item: TrainingApplication) =>
    mutateRow(
      "training_applications",
      item.id,
      {
        admin_response: applicationResponse.trim() || null,
        admin_notes: applicationNotes.trim() || null,
        updated_at: new Date().toISOString(),
      },
      "Application response and internal notes saved."
    );

  const changeApplicationStatus = (
    item: TrainingApplication,
    status: string
  ) =>
    mutateRow(
      "training_applications",
      item.id,
      {
        status,
        updated_at: new Date().toISOString(),
      },
      `Application ${item.application_number} marked as ${statusLabel(status)}.`
    );

  function markApplicationEnrolled(item: TrainingApplication) {
    clearMessages();

    if (item.status !== "accepted") {
      setError("Accept this applicant before marking them as enrolled.");
      return;
    }

    if (item.enrolled_at) {
      setError("This applicant has already been marked as enrolled.");
      return;
    }

    mutateRow(
      "training_applications",
      item.id,
      { enrolled_at: new Date().toISOString() },
      `${item.full_name} has been marked as enrolled.`
    );
  }

  // Training programmes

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
      syllabus: Array.isArray(item.syllabus)
        ? item.syllabus.join("\n")
        : "",
      sort_order: String(item.sort_order ?? 0),
    });

    clearMessages();
    setNotice("Editing training programme.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const resetProgramForm = () => {
    setEditingProgramId(null);
    setProgramForm(EMPTY_PROGRAM);
  };

  async function saveProgram(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!programForm.title.trim()) {
      setError("Enter a programme title.");
      return;
    }

    if (!programForm.short_description.trim()) {
      setError("Enter a short programme description.");
      return;
    }

    if (!programForm.description.trim()) {
      setError("Enter the full programme description.");
      return;
    }

    const slug = makeSlug(programForm.title);

    if (!slug) {
      setError("Enter a valid programme title.");
      return;
    }

    const payload = {
      title: programForm.title.trim(),
      slug,
      short_description: programForm.short_description.trim(),
      description: programForm.description.trim(),
      duration: programForm.duration.trim() || "To be announced",
      level: programForm.level,
      learning_format: programForm.learning_format,
      prerequisites: programForm.prerequisites.trim() || null,
      syllabus: programForm.syllabus
        .split("\n")
        .map((value) => value.trim())
        .filter(Boolean),
      sort_order: Number(programForm.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };

    setLoading(true);

    try {
      const currentEditingId = editingProgramId;

      const result = currentEditingId
        ? await supabase
            .from("training_programs")
            .update(payload)
            .eq("id", currentEditingId)
        : await supabase.from("training_programs").insert({
            ...payload,
            active: true,
          });

      if (result.error) {
        setError(result.error.message);
        return;
      }

      resetProgramForm();

      setNotice(
        currentEditingId
          ? "Training programme updated."
          : "Training programme created and activated."
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save training programme."
      );
    } finally {
      setLoading(false);
    }
  }

  const toggleProgram = (item: TrainingProgram) =>
    mutateRow(
      "training_programs",
      item.id,
      {
        active: !item.active,
        updated_at: new Date().toISOString(),
      },
      item.active
        ? "Programme deactivated."
        : "Programme activated and available for applications."
    );

  function deleteProgram(item: TrainingProgram) {
    const linked = trainingApplications.filter(
      (application) => application.programme_id === item.id
    ).length;

    if (linked > 0) {
      setError(
        `This programme has ${linked} application(s). Deactivate it instead of deleting it to preserve application history.`
      );
      return;
    }

    deleteRow(
      "training_programs",
      item.id,
      `Delete programme "${item.title}"?`,
      "Training programme deleted.",
      () => {
        if (editingProgramId === item.id) resetProgramForm();
      }
    );
  }

  // Interviews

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

  const resetInterviewForm = () => {
    setEditingInterviewId(null);
    setInterviewForm(EMPTY_INTERVIEW);
  };

  async function saveInterview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();

    if (!interviewApplicationId) {
      setError("Select an applicant for this interview.");
      return;
    }

    if (!interviewForm.scheduled_at) {
      setError("Choose an interview date and time.");
      return;
    }

    const scheduledAt = new Date(interviewForm.scheduled_at);

    if (Number.isNaN(scheduledAt.getTime())) {
      setError("Enter a valid interview date.");
      return;
    }

    const duration = Number(interviewForm.duration_minutes);

    if (!Number.isInteger(duration) || duration < 10 || duration > 180) {
      setError("Interview duration must be between 10 and 180 minutes.");
      return;
    }

    const payload = {
      application_id: interviewApplicationId,
      scheduled_at: scheduledAt.toISOString(),
      duration_minutes: duration,
      meeting_url: interviewForm.meeting_url.trim() || null,
      meeting_platform:
        interviewForm.meeting_platform.trim() || "Google Meet",
      admin_message: interviewForm.admin_message.trim() || null,
      client_message: interviewForm.client_message.trim() || null,
      status: "scheduled",
      updated_at: new Date().toISOString(),
    };

    setLoading(true);

    try {
      const currentEditingId = editingInterviewId;

      const result = currentEditingId
        ? await supabase
            .from("training_interviews")
            .update(payload)
            .eq("id", currentEditingId)
        : await supabase.from("training_interviews").insert(payload);

      if (result.error) {
        setError(result.error.message);
        return;
      }

      const applicant = trainingApplications.find(
        (application) => application.id === interviewApplicationId
      );

      if (
        applicant &&
        applicant.status !== "accepted" &&
        applicant.status !== "rejected"
      ) {
        const { error: statusError } = await supabase
          .from("training_applications")
          .update({ status: "interview_scheduled" })
          .eq("id", applicant.id);

        if (statusError) {
          setError(
            `Interview saved, but application status could not be updated: ${statusError.message}`
          );
        }
      }

      resetInterviewForm();

      setNotice(
        currentEditingId ? "Interview updated." : "Interview scheduled."
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save interview."
      );
    } finally {
      setLoading(false);
    }
  }

  const updateInterviewStatus = (
    item: TrainingInterview,
    status: string
  ) =>
    mutateRow(
      "training_interviews",
      item.id,
      {
        status,
        updated_at: new Date().toISOString(),
      },
      `Interview marked as ${statusLabel(status)}.`
    );

  const deleteInterview = (item: TrainingInterview) =>
    deleteRow(
      "training_interviews",
      item.id,
      "Delete this interview record?",
      "Interview record deleted."
    );

  // Derived dashboard data

  const pendingAppointments = appointments.filter(
    (item) => item.status === "pending"
  );

  const submittedApplications = trainingApplications.filter(
    (item) => item.status === "submitted"
  ).length;

  const underReviewApplications = trainingApplications.filter(
    (item) => item.status === "under_review"
  ).length;

  const acceptedApplications = trainingApplications.filter(
    (item) => item.status === "accepted"
  ).length;

  const enrolledApplications = trainingApplications.filter(
    (item) => !!item.enrolled_at
  ).length;

  const filteredApplications = useMemo(() => {
    const search = applicationSearch.trim().toLowerCase();

    return trainingApplications.filter((item) => {
      const matchesSearch =
        !search ||
        [
          item.full_name,
          item.email,
          item.application_number,
          item.phone,
          item.country,
          programName(item.programme_id),
        ].some((value) => (value || "").toLowerCase().includes(search));

      const matchesFilter =
        applicationFilter === "all" ||
        (applicationFilter === "enrolled"
          ? !!item.enrolled_at
          : item.status === applicationFilter);

      return matchesSearch && matchesFilter;
    });
  }, [
    trainingApplications,
    applicationSearch,
    applicationFilter,
    trainingPrograms,
  ]);

  const selectedApplicant = trainingApplications.find(
    (application) => application.id === selectedApplication
  );

  const filteredAppointments = appointments.filter((item) => {
    const search = globalSearch.toLowerCase().trim();
    return (
      !search ||
      [
        item.full_name,
        item.email,
        item.meeting_type,
        item.status,
        item.date,
      ].some((value) => (value || "").toLowerCase().includes(search))
    );
  });

  const filteredEnquiries = enquiries.filter((item) => {
    const search = globalSearch.toLowerCase().trim();
    return (
      !search ||
      [
        item.client_name,
        item.email,
        item.project_title,
        item.project_type || "",
        item.status,
      ].some((value) => value.toLowerCase().includes(search))
    );
  });

  const filteredProjects = projects.filter((item) => {
    const search = globalSearch.toLowerCase().trim();
    return (
      !search ||
      [item.title, item.category || "", item.status].some((value) =>
        value.toLowerCase().includes(search)
      )
    );
  });

  const filteredTestimonials = testimonials.filter((item) => {
    const search = globalSearch.toLowerCase().trim();
    return (
      !search ||
      [item.client_name, item.location].some((value) =>
        value.toLowerCase().includes(search)
      )
    );
  });

  const filteredReviews = reviews.filter((item) => {
    const search = globalSearch.toLowerCase().trim();
    return (
      !search ||
      [item.client_name, item.location].some((value) =>
        value.toLowerCase().includes(search)
      )
    );
  });

  const filteredNews = news.filter((item) => {
    const search = globalSearch.toLowerCase().trim();
    return (
      !search ||
      [item.title, item.excerpt || "", item.slug].some((value) =>
        value.toLowerCase().includes(search)
      )
    );
  });

  const filteredServices = services.filter((item) => {
    const search = globalSearch.toLowerCase().trim();
    return (
      !search ||
      [item.title, item.category, item.description].some((value) =>
        value.toLowerCase().includes(search)
      )
    );
  });

  const nav: {
    key: Tab;
    label: string;
    icon: string;
    count?: number;
  }[] = [
    { key: "overview", label: "Overview", icon: "◫" },
    {
      key: "appointments",
      label: "Appointments",
      icon: "▦",
      count: pendingAppointments.length,
    },
    { key: "enquiries", label: "Project enquiries", icon: "✉" },
    { key: "projects", label: "Portfolio projects", icon: "▣" },
    { key: "testimonials", label: "Video testimonials", icon: "▶" },
    { key: "reviews", label: "Client reviews", icon: "★" },
    { key: "news", label: "News & updates", icon: "▤" },
    { key: "services", label: "Services & pricing", icon: "◇" },
    {
      key: "trainings",
      label: "Training academy",
      icon: "⌂",
      count: submittedApplications,
    },
    { key: "payments", label: "Payment management", icon: "₦" },
  ];

  const currentTitle =
    nav.find((item) => item.key === tab)?.label || "Overview";

  const statCards = [
    {
      label: "Appointments",
      value: appointments.length,
      detail: `${pendingAppointments.length} awaiting confirmation`,
      icon: "▦",
      accent: "blue",
    },
    {
      label: "Project requests",
      value: enquiries.length,
      detail: `${enquiries.filter((item) => item.status === "pending" || item.status === "new").length} new requests`,
      icon: "✉",
      accent: "gold",
    },
    {
      label: "Portfolio projects",
      value: projects.length,
      detail: `${projects.filter((item) => item.published).length} published`,
      icon: "▣",
      accent: "purple",
    },
    {
      label: "Academy applications",
      value: trainingApplications.length,
      detail: `${submittedApplications} new submissions`,
      icon: "⌂",
      accent: "green",
    },
  ];

  const pageSize = 8;

  const paginate = <T,>(items: T[]) => {
    const start = (recordPage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  };

  if (checking) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#07111f] px-6 text-slate-300">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-blue-500/20 border-t-blue-500" />
          <p className="text-sm">Checking administrator access...</p>
        </div>
      </main>
    );
  }

  if (!adminId) {
    return (
      <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#07111f] px-5 py-12 text-white">
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl" />

        <form
          onSubmit={requestMagicLink}
          className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#101e31] p-7 shadow-2xl md:p-9"
        >
          <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-3xl font-black shadow-lg shadow-blue-600/20">
            M
          </div>

          <p className="font-mono text-[10px] font-semibold tracking-[.25em] text-blue-400">
            MOSCO DEVELOPER
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Admin sign in
          </h1>

          <p className="mt-3 text-sm leading-7 text-slate-400">
            Access your secure workspace using your authorized administrator
            email.
          </p>

          <label className="mb-2 mt-7 block text-sm font-medium text-slate-300">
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
            className={cn(primary, "mt-5 w-full")}
          >
            {sendingLink ? "Sending secure link..." : "Send secure sign-in link"}
          </button>

          {linkSent && (
            <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
              Sign-in link sent. Check your inbox and spam folder.
            </div>
          )}

          {notice && (
            <p className="mt-4 text-sm text-emerald-300">{notice}</p>
          )}

          {error && (
            <p className="mt-4 text-sm text-rose-300">{error}</p>
          )}

          <a
            href="/"
            className="mt-7 block text-center text-sm text-blue-300 hover:text-blue-200"
          >
            ← Back to website
          </a>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] text-white">
      <div className="md:flex">
        {/* SIDEBAR */}

        <aside className="relative z-20 w-full border-b border-white/10 bg-[#0b192a] md:fixed md:inset-y-0 md:left-0 md:flex md:w-[265px] md:flex-col md:border-b-0 md:border-r">
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-5">
            <a href="/" className="flex min-w-0 items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-600 text-2xl font-black shadow-lg shadow-blue-600/20">
                M
              </span>
              <span className="text-lg font-extrabold tracking-tight">
                MOSCO<span className="text-blue-400">DEV.</span>
              </span>
            </a>

            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              Admin
            </span>
          </div>

          <div className="px-4 pt-6">
            <p className="mb-3 px-3 font-mono text-[10px] font-semibold tracking-[.22em] text-slate-500">
              WORKSPACE MENU
            </p>

            <nav className="grid grid-cols-2 gap-1.5 md:grid-cols-1">
              {nav.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => changeTab(item.key)}
                  className={cn(
                    "flex min-w-0 items-center justify-between gap-2 rounded-xl px-3 py-3 text-left text-xs font-medium transition md:text-sm",
                    tab === item.key
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/15"
                      : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="text-base">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </span>

                  {!!item.count && (
                    <span
                      className={cn(
                        "grid h-5 min-w-5 shrink-0 place-items-center rounded-full px-1 text-[10px] font-bold",
                        tab === item.key
                          ? "bg-white/20 text-white"
                          : "bg-rose-500 text-white"
                      )}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="mt-6 border-t border-white/[0.07] px-5 py-5 md:mt-auto">
            <div className="mb-4 rounded-xl bg-white/[0.04] p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Signed in as
              </p>
              <p className="mt-2 break-all text-xs font-medium text-slate-300">
                {userEmail}
              </p>
            </div>

            <a
              href="/"
              className="mb-2 flex items-center justify-center rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-300 transition hover:bg-white/5"
            >
              View website ↗
            </a>

            <button
              type="button"
              onClick={logout}
              className="w-full rounded-xl border border-rose-500/20 px-4 py-3 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10"
            >
              Sign out
            </button>

            <p className="mt-5 text-center text-[10px] text-slate-600">
              MOSCO DEVELOPER · CONTROL CENTER
            </p>
          </div>
        </aside>

        {/* MAIN CONTENT */}

        <section className="min-w-0 flex-1 md:ml-[265px]">
          <header className="sticky top-0 z-10 border-b border-white/[0.07] bg-[#07111f]/95 px-5 py-4 backdrop-blur-xl md:px-9">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-[.2em] text-blue-400">
                  MOSCO DEVELOPER / CONTROL CENTER
                </p>
                <h1 className="mt-1 text-xl font-bold tracking-tight md:text-2xl">
                  {currentTitle}
                </h1>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-300 sm:inline-flex">
                  ● Workspace active
                </span>

                <button
                  type="button"
                  onClick={loadDashboard}
                  disabled={loading}
                  className={secondary}
                >
                  {loading ? "Refreshing..." : "↻ Refresh"}
                </button>
              </div>
            </div>
          </header>

          <div className="px-5 py-6 md:px-9 md:py-8">
            {error && (
              <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300">
                <p>{error}</p>
                <button
                  type="button"
                  onClick={() => setError("")}
                  className="text-rose-200"
                >
                  ✕
                </button>
              </div>
            )}

            {notice && (
              <div className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                <p>{notice}</p>
                <button
                  type="button"
                  onClick={() => setNotice("")}
                  className="text-emerald-200"
                >
                  ✕
                </button>
              </div>
            )}

            {loading && (
              <div className="mb-5 flex items-center gap-3 text-xs text-slate-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-blue-400" />
                Loading or saving dashboard data...
              </div>
            )}

            {/* OVERVIEW */}

            {tab === "overview" && (
              <div className="space-y-6">
                <div className="relative overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-[#142e50] via-[#10243c] to-[#101e31] p-6 md:p-8">
                  <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

                  <div className="relative">
                    <p className="text-xs font-semibold uppercase tracking-[.2em] text-blue-300">
                      Administrator workspace
                    </p>

                    <h2 className="mt-3 max-w-xl text-2xl font-bold leading-tight md:text-3xl">
                      Welcome back to your control center.
                    </h2>

                    <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">
                      Manage client requests, appointments, portfolio content,
                      services, academy applications and payments from one
                      workspace.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => changeTab("appointments")}
                        className={primary}
                      >
                        Review appointments
                      </button>

                      <button
                        type="button"
                        onClick={() => changeTab("enquiries")}
                        className="rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-white hover:bg-white/5"
                      >
                        View client requests
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {statCards.map((card) => (
                    <div
                      key={card.label}
                      className="rounded-2xl border border-white/[0.08] bg-[#101e31] p-5 transition hover:border-blue-500/30"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-400">
                          {card.label}
                        </p>

                        <span
                          className={cn(
                            "grid h-10 w-10 place-items-center rounded-xl text-lg",
                            card.accent === "gold" &&
                              "bg-amber-400/10 text-amber-300",
                            card.accent === "blue" &&
                              "bg-blue-500/10 text-blue-300",
                            card.accent === "purple" &&
                              "bg-purple-400/10 text-purple-300",
                            card.accent === "green" &&
                              "bg-emerald-400/10 text-emerald-300"
                          )}
                        >
                          {card.icon}
                        </span>
                      </div>

                      <p className="mt-5 text-4xl font-bold tabular-nums">
                        {card.value}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        {card.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    ["Published news", news.filter((item) => item.published).length],
                    ["Active services", services.filter((item) => item.active).length],
                    ["Client reviews", reviews.length],
                    ["Enrolled learners", enrolledApplications],
                  ].map(([label, value]) => (
                    <div key={String(label)} className={panel}>
                      <p className="text-xs text-slate-500">{label}</p>
                      <p className="mt-3 text-3xl font-bold">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-6 xl:grid-cols-2">
                  <div className={panel}>
                    <SectionHeading
                      title="Latest appointment requests"
                      action={
                        <button
                          type="button"
                          onClick={() => changeTab("appointments")}
                          className={secondary}
                        >
                          View all →
                        </button>
                      }
                    />

                    {appointments.slice(0, 5).length === 0 ? (
                      <EmptyState title="No appointment requests yet" />
                    ) : (
                      <div className="divide-y divide-white/[0.07]">
                        {appointments.slice(0, 5).map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 py-4"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold">
                                {item.full_name}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {meetingTypeLabel(item.meeting_type)} ·{" "}
                                {item.date} · {item.time}
                              </p>
                            </div>
                            <StatusBadge value={item.status} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className={panel}>
                    <SectionHeading
                      title="Latest project enquiries"
                      action={
                        <button
                          type="button"
                          onClick={() => changeTab("enquiries")}
                          className={secondary}
                        >
                          View all →
                        </button>
                      }
                    />

                    {enquiries.slice(0, 5).length === 0 ? (
                      <EmptyState title="No project enquiries yet" />
                    ) : (
                      <div className="divide-y divide-white/[0.07]">
                        {enquiries.slice(0, 5).map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 py-4"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold">
                                {item.client_name}
                              </p>
                              <p className="mt-1 truncate text-xs text-slate-500">
                                {item.project_title} · {item.email}
                              </p>
                            </div>
                            <StatusBadge value={item.status} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className={panel}>
                  <SectionHeading
                    title="Latest academy applications"
                    action={
                      <button
                        type="button"
                        onClick={() => changeTab("trainings")}
                        className={secondary}
                      >
                        Manage academy →
                      </button>
                    }
                  />

                  {trainingApplications.slice(0, 5).length === 0 ? (
                    <EmptyState title="No training applications received yet" />
                  ) : (
                    <div className="divide-y divide-white/[0.07]">
                      {trainingApplications.slice(0, 5).map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-4"
                        >
                          <div>
                            <p className="font-semibold">{item.full_name}</p>
                            <p className="mt-1 text-xs text-slate-500">
                              {item.application_number} ·{" "}
                              {programName(item.programme_id)}
                            </p>
                          </div>
                          <StatusBadge value={item.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* APPOINTMENTS */}

            {tab === "appointments" && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    ["Total bookings", appointments.length],
                    ["Awaiting confirmation", pendingAppointments.length],
                    [
                      "Confirmed",
                      appointments.filter((item) => item.status === "confirmed").length,
                    ],
                  ].map(([label, value]) => (
                    <div key={String(label)} className={panel}>
                      <p className="text-sm text-slate-400">{label}</p>
                      <p className="mt-3 text-3xl font-bold">{value}</p>
                    </div>
                  ))}
                </div>

                <div className={panel}>
                  <SectionHeading
                    title="Appointment management"
                    description="Review, confirm, reschedule and manage client booking requests."
                  />

                  <div className="mb-5">
                    <SearchBox
                      value={globalSearch}
                      onChange={(value) => {
                        setGlobalSearch(value);
                        resetPage();
                      }}
                      placeholder="Search client, email, meeting type or status..."
                    />
                  </div>

                  <div className="space-y-4">
                    {paginate(filteredAppointments).map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-white/[0.08] bg-[#081525] p-4 md:p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-lg font-bold">
                                {item.full_name}
                              </h3>
                              <StatusBadge value={item.status} />
                            </div>

                            <p className="mt-1 break-all text-sm text-slate-400">
                              {item.email}
                            </p>

                            <p className="mt-2 text-xs text-blue-300">
                              {meetingTypeLabel(item.meeting_type)}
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
                            className={cn(field, "w-auto min-w-36")}
                          >
                            {[
                              "pending",
                              "confirmed",
                              "completed",
                              "cancelled",
                            ].map((status) => (
                              <option key={status} value={status}>
                                {statusLabel(status)}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          {[
                            ["Date", item.date],
                            ["Time", item.time],
                            ["Timezone", item.timezone],
                            ["WhatsApp", item.whatsapp || "Not provided"],
                          ].map(([label, value]) => (
                            <div
                              key={label}
                              className="rounded-xl bg-white/[0.035] p-3"
                            >
                              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                                {label}
                              </p>
                              <p className="mt-1 break-words text-sm font-medium text-slate-200">
                                {value}
                              </p>
                            </div>
                          ))}
                        </div>

                        {item.subject && (
                          <div className="mt-4">
                            <p className="text-xs text-slate-500">Subject</p>
                            <p className="mt-1 text-sm">{item.subject}</p>
                          </div>
                        )}

                        {item.message && (
                          <div className="mt-4 rounded-xl bg-white/[0.035] p-4">
                            <p className="mb-2 text-xs text-slate-500">
                              Additional details
                            </p>
                            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                              {item.message}
                            </p>
                          </div>
                        )}

                        <p className="mt-4 text-xs text-slate-600">
                          Submitted: {formatDate(item.created_at)}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateAppointmentStatus(item.id, "confirmed")
                            }
                            className={primary}
                          >
                            Confirm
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
                            WhatsApp ↗
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateAppointmentStatus(item.id, "completed")
                            }
                            className={secondary}
                          >
                            Complete
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateAppointmentStatus(item.id, "cancelled")
                            }
                            className={danger}
                          >
                            Cancel
                          </button>
                        </div>
                      </article>
                    ))}

                    {filteredAppointments.length === 0 && (
                      <EmptyState title="No matching appointments" />
                    )}
                  </div>

                  <Pagination
                    page={recordPage}
                    total={filteredAppointments.length}
                    pageSize={pageSize}
                    onPageChange={setRecordPage}
                  />
                </div>
              </div>
            )}

            {/* ENQUIRIES */}

            {tab === "enquiries" && (
              <div className={panel}>
                <SectionHeading
                  title="Client project enquiries"
                  description="Review incoming project requests and contact clients directly."
                />

                <div className="mb-5">
                  <SearchBox
                    value={globalSearch}
                    onChange={(value) => {
                      setGlobalSearch(value);
                      resetPage();
                    }}
                    placeholder="Search client, email, project or status..."
                  />
                </div>

                <div className="space-y-4">
                  {paginate(filteredEnquiries).map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-white/[0.08] bg-[#081525] p-4 md:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold">
                            {item.project_title}
                          </h3>
                          <p className="mt-1 text-sm text-slate-400">
                            {item.client_name} · {item.email}
                          </p>
                        </div>

                        <StatusBadge value={item.status} />
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                          ["Category", item.project_type || "Not specified"],
                          ["WhatsApp", item.whatsapp || "Not provided"],
                          ["Delivery", item.delivery_date || "Not specified"],
                          ["Budget", item.budget || "Not specified"],
                        ].map(([label, value]) => (
                          <div
                            key={label}
                            className="rounded-xl bg-white/[0.035] p-3"
                          >
                            <p className="text-[10px] uppercase tracking-wider text-slate-500">
                              {label}
                            </p>
                            <p className="mt-1 text-sm text-slate-200">
                              {value}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 rounded-xl bg-white/[0.035] p-4">
                        <p className="mb-2 text-xs text-slate-500">
                          Project explanation
                        </p>
                        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                          {item.project_description}
                        </p>
                      </div>

                      <p className="mt-4 text-xs text-slate-600">
                        Received: {formatDate(item.created_at)}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <select
                          value={item.status}
                          onChange={(event) =>
                            updateEnquiry(item.id, event.target.value)
                          }
                          className={cn(field, "w-auto")}
                        >
                          {[
                            "pending",
                            "reviewing",
                            "accepted",
                            "completed",
                            "cancelled",
                          ].map((status) => (
                            <option key={status} value={status}>
                              {statusLabel(status)}
                            </option>
                          ))}
                        </select>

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
                          WhatsApp ↗
                        </button>
                      </div>
                    </article>
                  ))}

                  {filteredEnquiries.length === 0 && (
                    <EmptyState title="No matching project enquiries" />
                  )}
                </div>

                <Pagination
                  page={recordPage}
                  total={filteredEnquiries.length}
                  pageSize={pageSize}
                  onPageChange={setRecordPage}
                />
              </div>
            )}

            {/* PROJECTS */}

            {tab === "projects" && (
              <div className="space-y-6">
                <form onSubmit={addProject} className={panel}>
                  <SectionHeading
                    title="Add portfolio project"
                    description="Upload a project and decide when it should appear publicly."
                  />

                  <div className="grid gap-4 md:grid-cols-2">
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
                  </div>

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
                    className={cn(field, "mt-4")}
                  />

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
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

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(event) =>
                        setProjectPhoto(event.target.files?.[0] || null)
                      }
                      className="block w-full rounded-xl border border-white/10 bg-[#081525] p-3 text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white"
                      required
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={loading}
                      className={primary}
                    >
                      Upload project and photo
                    </button>

                    <p className="text-xs text-slate-500">
                      Maximum photo size: 5 MB. New projects are unpublished.
                    </p>
                  </div>
                </form>

                <div className={panel}>
                  <SectionHeading
                    title="Portfolio library"
                    description={`${projects.length} saved project(s).`}
                  />

                  <div className="mb-5">
                    <SearchBox
                      value={globalSearch}
                      onChange={(value) => {
                        setGlobalSearch(value);
                        resetPage();
                      }}
                      placeholder="Search project title, category or status..."
                    />
                  </div>

                  <div className="grid gap-4 lg:grid-cols-2">
                    {paginate(filteredProjects).map((item) => (
                      <article
                        key={item.id}
                        className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#081525]"
                      >
                        {item.image_url && (
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="h-48 w-full object-cover"
                          />
                        )}

                        <div className="p-5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-bold">{item.title}</h3>
                            <StatusBadge
                              value={item.published ? "published" : "hidden"}
                            />
                          </div>

                          <p className="mt-2 text-xs text-blue-300">
                            {item.category || "Uncategorized"} ·{" "}
                            {statusLabel(item.status)}
                          </p>

                          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">
                            {item.description || "No description provided."}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => toggleProject(item)}
                              className={secondary}
                            >
                              {item.published ? "Hide project" : "Publish"}
                            </button>

                            {item.project_url && (
                              <a
                                href={item.project_url}
                                target="_blank"
                                rel="noreferrer"
                                className={secondary}
                              >
                                Live site ↗
                              </a>
                            )}

                            {item.github_url && (
                              <a
                                href={item.github_url}
                                target="_blank"
                                rel="noreferrer"
                                className={secondary}
                              >
                                GitHub ↗
                              </a>
                            )}

                            <button
                              type="button"
                              onClick={() => deleteProject(item)}
                              className={danger}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>

                  {filteredProjects.length === 0 && (
                    <EmptyState title="No matching projects" />
                  )}

                  <Pagination
                    page={recordPage}
                    total={filteredProjects.length}
                    pageSize={pageSize}
                    onPageChange={setRecordPage}
                  />
                </div>
              </div>
            )}

            {/* TESTIMONIALS */}

            {tab === "testimonials" && (
              <div className="space-y-6">
                <form onSubmit={uploadTestimonial} className={panel}>
                  <SectionHeading
                    title="Upload client video testimonial"
                    description="Add a client video to your website testimonial section."
                  />

                  <div className="grid gap-4 md:grid-cols-2">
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
                  </div>

                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    required
                    onChange={(event) =>
                      setVideoFile(event.target.files?.[0] || null)
                    }
                    className="mt-4 block w-full rounded-xl border border-white/10 bg-[#081525] p-3 text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white"
                  />

                  <button
                    type="submit"
                    disabled={loading}
                    className={cn(primary, "mt-4")}
                  >
                    Upload video
                  </button>

                  <p className="mt-3 text-xs text-slate-500">
                    Maximum video size: 100 MB. Videos remain hidden until
                    published.
                  </p>
                </form>

                <div className={panel}>
                  <SectionHeading
                    title="Video testimonial library"
                    description={`${testimonials.length} saved testimonial(s).`}
                  />

                  <div className="mb-5">
                    <SearchBox
                      value={globalSearch}
                      onChange={(value) => {
                        setGlobalSearch(value);
                        resetPage();
                      }}
                      placeholder="Search client name or location..."
                    />
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    {paginate(filteredTestimonials).map((item) => (
                      <article
                        key={item.id}
                        className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#081525] p-4"
                      >
                        <video
                          src={item.video_url}
                          controls
                          preload="metadata"
                          className="mb-4 max-h-64 w-full rounded-xl bg-black"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h3 className="font-bold">{item.client_name}</h3>
                            <p className="mt-1 text-sm text-slate-400">
                              {item.location}
                            </p>
                          </div>

                          <StatusBadge
                            value={item.published ? "published" : "hidden"}
                          />
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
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
                      </article>
                    ))}
                  </div>

                  {filteredTestimonials.length === 0 && (
                    <EmptyState title="No matching testimonials" />
                  )}

                  <Pagination
                    page={recordPage}
                    total={filteredTestimonials.length}
                    pageSize={pageSize}
                    onPageChange={setRecordPage}
                  />
                </div>
              </div>
            )}

            {/* REVIEWS */}

            {tab === "reviews" && (
              <div className={panel}>
                <SectionHeading
                  title="Client reviews"
                  description="Review customer feedback and control which reviews appear on your website."
                />

                <div className="mb-5">
                  <SearchBox
                    value={globalSearch}
                    onChange={(value) => {
                      setGlobalSearch(value);
                      resetPage();
                    }}
                    placeholder="Search client name or location..."
                  />
                </div>

                <div className="space-y-3">
                  {paginate(filteredReviews).map((item) => {
                    const rating = Math.min(
                      5,
                      Math.max(0, Number(item.rating) || 0)
                    );

                    return (
                      <article
                        key={item.id}
                        className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#081525] p-4 sm:flex-row sm:items-center"
                      >
                        {item.photo_url ? (
                          <img
                            src={item.photo_url}
                            alt={item.client_name}
                            className="h-16 w-16 rounded-2xl object-cover"
                          />
                        ) : (
                          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-blue-500/10 text-xl font-bold text-blue-300">
                            {item.client_name.charAt(0).toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold">{item.client_name}</h3>
                            <StatusBadge
                              value={item.approved ? "published" : "hidden"}
                            />
                          </div>

                          <p className="mt-1 text-sm text-slate-400">
                            {item.location}
                          </p>

                          <p className="mt-1 text-lg tracking-wider text-amber-300">
                            {"★".repeat(rating)}
                            <span className="text-slate-700">
                              {"☆".repeat(5 - rating)}
                            </span>
                          </p>

                          <p className="mt-1 text-xs text-slate-600">
                            {formatDate(item.created_at)}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => toggleReview(item)}
                            className={secondary}
                          >
                            {item.approved ? "Hide review" : "Publish review"}
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteReview(item.id)}
                            className={danger}
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    );
                  })}

                  {filteredReviews.length === 0 && (
                    <EmptyState title="No matching client reviews" />
                  )}
                </div>

                <Pagination
                  page={recordPage}
                  total={filteredReviews.length}
                  pageSize={pageSize}
                  onPageChange={setRecordPage}
                />
              </div>
            )}

            {/* NEWS */}

            {tab === "news" && (
              <div className="space-y-6">
                <form onSubmit={saveNews} className={panel}>
                  <SectionHeading
                    title={editingNewsId ? "Edit news post" : "Create news and updates"}
                    description="Publish announcements, offers, company news and website updates."
                    action={
                      editingNewsId ? (
                        <button
                          type="button"
                          onClick={resetNewsForm}
                          className={secondary}
                        >
                          Cancel editing
                        </button>
                      ) : undefined
                    }
                  />

                  <div className="space-y-4">
                    <input
                      required
                      maxLength={180}
                      placeholder="News title"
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
                      rows={8}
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

                    <div>
                      <label className="mb-2 block text-sm text-slate-300">
                        Thumbnail image
                      </label>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) =>
                          setNewsPhoto(event.target.files?.[0] || null)
                        }
                        className="block w-full rounded-xl border border-white/10 bg-[#081525] p-3 text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white"
                      />
                    </div>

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

                    <p className="text-xs text-slate-500">
                      New posts are saved as unpublished. Publish them when
                      ready.
                    </p>
                  </div>
                </form>

                <div className={panel}>
                  <SectionHeading
                    title="News library"
                    description={`${news.length} saved post(s).`}
                  />

                  <div className="mb-5">
                    <SearchBox
                      value={globalSearch}
                      onChange={(value) => {
                        setGlobalSearch(value);
                        resetPage();
                      }}
                      placeholder="Search news title, summary or slug..."
                    />
                  </div>

                  <div className="space-y-4">
                    {paginate(filteredNews).map((item) => (
                      <article
                        key={item.id}
                        className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#081525] p-4 sm:flex-row"
                      >
                        {item.thumbnail_url && (
                          <img
                            src={item.thumbnail_url}
                            alt={item.title}
                            className="h-36 w-full rounded-xl object-cover sm:w-44"
                          />
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold">{item.title}</h3>
                            <StatusBadge
                              value={item.published ? "published" : "hidden"}
                            />
                          </div>

                          <p className="mt-2 text-sm leading-6 text-slate-400">
                            {item.excerpt}
                          </p>

                          <p className="mt-2 break-all text-xs text-blue-300">
                            /news/{item.slug}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-2">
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

                    {filteredNews.length === 0 && (
                      <EmptyState title="No matching news posts" />
                    )}
                  </div>

                  <Pagination
                    page={recordPage}
                    total={filteredNews.length}
                    pageSize={pageSize}
                    onPageChange={setRecordPage}
                  />
                </div>
              </div>
            )}

            {/* SERVICES */}

            {tab === "services" && (
              <div className="space-y-6">
                <form onSubmit={saveService} className={panel}>
                  <SectionHeading
                    title={editingServiceId ? "Edit service" : "Add a service"}
                    description="Manage your public services, descriptions, pricing and delivery information."
                    action={
                      editingServiceId ? (
                        <button
                          type="button"
                          onClick={resetServiceForm}
                          className={secondary}
                        >
                          Cancel editing
                        </button>
                      ) : undefined
                    }
                  />

                  <div className="grid gap-4 md:grid-cols-2">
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
                  </div>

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
                    className={cn(field, "mt-4")}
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
                    className={cn(field, "mt-4")}
                  />

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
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
                      <option value="quote">Custom quote</option>
                      <option value="fixed">Fixed price</option>
                      <option value="starting_at">Starting price</option>
                    </select>

                    {serviceForm.price_type !== "quote" && (
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        placeholder="Price in USD"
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
                      placeholder="Estimated delivery time"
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
                      placeholder="Display order"
                      value={serviceForm.sort_order}
                      onChange={(event) =>
                        setServiceForm({
                          ...serviceForm,
                          sort_order: event.target.value,
                        })
                      }
                      className={field}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className={cn(primary, "mt-5")}
                  >
                    {loading
                      ? "Saving..."
                      : editingServiceId
                        ? "Save service changes"
                        : "Add service"}
                  </button>
                </form>

                <div className={panel}>
                  <SectionHeading
                    title="Services and pricing"
                    description={`${services.length} service(s) in your library.`}
                  />

                  <div className="mb-5">
                    <SearchBox
                      value={globalSearch}
                      onChange={(value) => {
                        setGlobalSearch(value);
                        resetPage();
                      }}
                      placeholder="Search service, category or description..."
                    />
                  </div>

                  <div className="grid gap-4 lg:grid-cols-2">
                    {paginate(filteredServices).map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-white/[0.08] bg-[#081525] p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                            {item.category}
                          </p>
                          <StatusBadge
                            value={item.active ? "active" : "inactive"}
                          />
                        </div>

                        <h3 className="mt-3 text-lg font-bold">
                          {item.title}
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-slate-400">
                          {item.description}
                        </p>

                        {Array.isArray(item.features) &&
                          item.features.length > 0 && (
                            <ul className="mt-4 space-y-2">
                              {item.features.map((feature, index) => (
                                <li
                                  key={`${item.id}-${index}`}
                                  className="text-sm text-slate-300"
                                >
                                  <span className="mr-2 text-amber-300">
                                    ✦
                                  </span>
                                  {feature}
                                </li>
                              ))}
                            </ul>
                          )}

                        <div className="mt-5 border-t border-white/[0.08] pt-4">
                          <p className="text-2xl font-bold text-amber-300">
                            {priceText(item)}
                            <span className="ml-1 text-xs font-normal text-slate-500">
                              USD
                            </span>
                          </p>

                          {item.delivery_time && (
                            <p className="mt-2 text-xs text-slate-500">
                              Delivery: {item.delivery_time}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => editService(item)}
                            className={secondary}
                          >
                            Edit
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
                  </div>

                  {filteredServices.length === 0 && (
                    <EmptyState title="No matching services" />
                  )}

                  <Pagination
                    page={recordPage}
                    total={filteredServices.length}
                    pageSize={pageSize}
                    onPageChange={setRecordPage}
                  />
                </div>
              </div>
            )}

            {/* TRAINING ACADEMY */}

            {tab === "trainings" && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    ["Applications", trainingApplications.length],
                    ["New submissions", submittedApplications],
                    ["Under review", underReviewApplications],
                    ["Accepted", acceptedApplications],
                    ["Enrolled learners", enrolledApplications],
                    ["Programmes", trainingPrograms.length],
                    [
                      "Active programmes",
                      trainingPrograms.filter((item) => item.active).length,
                    ],
                    ["Interviews", trainingInterviews.length],
                  ].map(([label, value]) => (
                    <div key={String(label)} className={panel}>
                      <p className="text-sm text-slate-400">{label}</p>
                      <p className="mt-3 text-3xl font-bold">{value}</p>
                    </div>
                  ))}
                </div>

                {/* APPLICATIONS */}

                <div className={panel}>
                  <SectionHeading
                    title="Training applications"
                    description="Review applicants, manage statuses, save private notes and respond to applicants."
                  />

                  <div className="mb-5 grid gap-3 md:grid-cols-[1fr_230px]">
                    <SearchBox
                      value={applicationSearch}
                      onChange={(value) => setApplicationSearch(value)}
                      placeholder="Search name, email, application number or programme..."
                    />

                    <select
                      value={applicationFilter}
                      onChange={(event) =>
                        setApplicationFilter(event.target.value)
                      }
                      className={field}
                    >
                      <option value="all">All applications</option>
                      {APPLICATION_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {statusLabel(status)}
                        </option>
                      ))}
                      <option value="enrolled">Enrolled</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    {filteredApplications.map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-white/[0.08] bg-[#081525] p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold tracking-wide text-blue-300">
                              {item.application_number}
                            </p>

                            <h3 className="mt-1 text-lg font-bold">
                              {item.full_name}
                            </h3>

                            <p className="mt-1 break-all text-sm text-slate-400">
                              {item.email} · {item.phone}
                            </p>

                            <p className="mt-1 text-sm text-slate-400">
                              {programName(item.programme_id)}
                            </p>

                            <p className="mt-1 text-xs text-slate-600">
                              Submitted: {formatDate(item.submitted_at)}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <StatusBadge value={item.status} />
                            {item.enrolled_at && (
                              <StatusBadge value="enrolled" />
                            )}
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            className={primary}
                            onClick={() => openApplication(item)}
                          >
                            Review application
                          </button>

                          <select
                            aria-label={`Application status for ${item.full_name}`}
                            value={item.status}
                            onChange={(event) =>
                              changeApplicationStatus(
                                item,
                                event.target.value
                              )
                            }
                            className={cn(field, "w-auto")}
                          >
                            {APPLICATION_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {statusLabel(status)}
                              </option>
                            ))}
                          </select>

                          {item.status === "accepted" && !item.enrolled_at && (
                            <button
                              type="button"
                              className={secondary}
                              onClick={() => markApplicationEnrolled(item)}
                            >
                              Mark enrolled
                            </button>
                          )}
                        </div>
                      </article>
                    ))}

                    {filteredApplications.length === 0 && (
                      <EmptyState title="No applications match this search or status" />
                    )}
                  </div>
                </div>

                {/* APPLICATION DETAILS */}

                {selectedApplicant && (
                  <div className={cn(panel, "border-blue-500/30")}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-blue-300">
                          {selectedApplicant.application_number}
                        </p>

                        <h2 className="mt-1 text-2xl font-bold">
                          {selectedApplicant.full_name}
                        </h2>

                        <p className="mt-1 text-sm text-slate-400">
                          {programName(selectedApplicant.programme_id)}
                        </p>
                      </div>

                      <button
                        type="button"
                        className={secondary}
                        onClick={() => setSelectedApplication(null)}
                      >
                        Close details
                      </button>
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
                        <div
                          key={label}
                          className="rounded-xl bg-[#081525] p-3"
                        >
                          <p className="text-[10px] uppercase tracking-wider text-slate-500">
                            {label}
                          </p>
                          <p className="mt-1 break-words text-sm font-medium">
                            {value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {selectedApplicant.portfolio_url && (
                      <p className="mt-4 text-sm">
                        Portfolio:{" "}
                        <a
                          href={selectedApplicant.portfolio_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-300 underline"
                        >
                          Open portfolio ↗
                        </a>
                      </p>
                    )}

                    <div className="mt-5 space-y-3">
                      {[
                        [
                          "Previous experience",
                          selectedApplicant.previous_experience || "Not provided",
                        ],
                        ["Learning goals", selectedApplicant.learning_goals],
                        ["Motivation", selectedApplicant.motivation],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="rounded-xl bg-[#081525] p-4"
                        >
                          <p className="text-xs uppercase tracking-wider text-slate-500">
                            {label}
                          </p>
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-300">
                            {value}
                          </p>
                        </div>
                      ))}

                      {selectedApplicant.answers &&
                        Object.keys(selectedApplicant.answers).length > 0 && (
                          <div className="rounded-xl bg-[#081525] p-4">
                            <p className="text-xs uppercase tracking-wider text-slate-500">
                              Additional answers
                            </p>
                            <pre className="mt-2 whitespace-pre-wrap break-words text-xs leading-6 text-slate-300">
                              {JSON.stringify(
                                selectedApplicant.answers,
                                null,
                                2
                              )}
                            </pre>
                          </div>
                        )}
                    </div>

                    <div className="mt-6 grid gap-4 lg:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-semibold">
                          Response to applicant
                        </label>

                        <textarea
                          rows={6}
                          value={applicationResponse}
                          onChange={(event) =>
                            setApplicationResponse(event.target.value)
                          }
                          placeholder="Write the response for the applicant..."
                          className={field}
                        />

                        <p className="mt-2 text-xs leading-5 text-slate-500">
                          Saving updates the application record. Actual email
                          delivery depends on your configured Supabase email
                          worker and Resend integration.
                        </p>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold">
                          Private admin notes
                        </label>

                        <textarea
                          rows={6}
                          value={applicationNotes}
                          onChange={(event) =>
                            setApplicationNotes(event.target.value)
                          }
                          placeholder="Internal notes. These are not the applicant response."
                          className={field}
                        />

                        <p className="mt-2 text-xs text-slate-500">
                          Private notes are stored separately from the
                          applicant response.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={primary}
                        onClick={() =>
                          saveApplicationReview(selectedApplicant)
                        }
                      >
                        Save response and notes
                      </button>

                      <button
                        type="button"
                        className={secondary}
                        onClick={() =>
                          changeApplicationStatus(
                            selectedApplicant,
                            "under_review"
                          )
                        }
                      >
                        Move to review
                      </button>

                      <button
                        type="button"
                        className={secondary}
                        onClick={() =>
                          changeApplicationStatus(
                            selectedApplicant,
                            "accepted"
                          )
                        }
                      >
                        Accept applicant
                      </button>

                      <button
                        type="button"
                        className={danger}
                        onClick={() =>
                          changeApplicationStatus(
                            selectedApplicant,
                            "rejected"
                          )
                        }
                      >
                        Reject applicant
                      </button>
                    </div>

                    {/* APPLICANT INTERVIEWS */}

                    <div className="mt-7 border-t border-white/10 pt-6">
                      <SectionHeading
                        title="Applicant interviews"
                        description="Manage interviews associated with this applicant."
                      />

                      <div className="space-y-3">
                        {trainingInterviews
                          .filter(
                            (item) =>
                              item.application_id === selectedApplicant.id
                          )
                          .map((item) => (
                            <div
                              key={item.id}
                              className="rounded-xl bg-[#081525] p-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                  <p className="font-semibold">
                                    {formatDate(item.scheduled_at)}
                                  </p>

                                  <p className="mt-1 text-sm text-slate-400">
                                    {item.duration_minutes} minutes ·{" "}
                                    {item.meeting_platform}
                                  </p>
                                </div>

                                <StatusBadge value={item.status} />
                              </div>

                              <select
                                value={item.status}
                                onChange={(event) =>
                                  updateInterviewStatus(
                                    item,
                                    event.target.value
                                  )
                                }
                                className={cn(field, "mt-3")}
                              >
                                {INTERVIEW_STATUSES.map((status) => (
                                  <option key={status} value={status}>
                                    {statusLabel(status)}
                                  </option>
                                ))}
                              </select>

                              {item.meeting_url && (
                                <a
                                  href={item.meeting_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-3 inline-block text-sm text-blue-300 underline"
                                >
                                  Open meeting link ↗
                                </a>
                              )}

                              {item.client_message && (
                                <p className="mt-3 whitespace-pre-wrap text-sm text-slate-300">
                                  Applicant message: {item.client_message}
                                </p>
                              )}

                              {item.admin_message && (
                                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-400">
                                  Admin message: {item.admin_message}
                                </p>
                              )}

                              <div className="mt-3 flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  className={secondary}
                                  onClick={() => editInterview(item)}
                                >
                                  Edit / reschedule
                                </button>

                                <button
                                  type="button"
                                  className={danger}
                                  onClick={() => deleteInterview(item)}
                                >
                                  Delete interview
                                </button>
                              </div>
                            </div>
                          ))}

                        {trainingInterviews.filter(
                          (item) =>
                            item.application_id === selectedApplicant.id
                        ).length === 0 && (
                          <EmptyState title="No interview scheduled for this applicant" />
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* INTERVIEW FORM */}

                <div className={panel}>
                  <SectionHeading
                    title={
                      editingInterviewId
                        ? "Edit / reschedule interview"
                        : "Schedule an interview"
                    }
                    description="Create an interview appointment for an applicant."
                  />

                  <form onSubmit={saveInterview} className="space-y-4">
                    <select
                      value={interviewApplicationId}
                      onChange={(event) =>
                        setInterviewApplicationId(event.target.value)
                      }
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
                        <label className="mb-2 block text-sm text-slate-300">
                          Interview date and time
                        </label>

                        <input
                          type="datetime-local"
                          required
                          value={interviewForm.scheduled_at}
                          onChange={(event) =>
                            setInterviewForm({
                              ...interviewForm,
                              scheduled_at: event.target.value,
                            })
                          }
                          className={field}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-slate-300">
                          Duration in minutes
                        </label>

                        <input
                          type="number"
                          min="10"
                          max="180"
                          step="5"
                          required
                          value={interviewForm.duration_minutes}
                          onChange={(event) =>
                            setInterviewForm({
                              ...interviewForm,
                              duration_minutes: event.target.value,
                            })
                          }
                          className={field}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <select
                        value={interviewForm.meeting_platform}
                        onChange={(event) =>
                          setInterviewForm({
                            ...interviewForm,
                            meeting_platform: event.target.value,
                          })
                        }
                        className={field}
                      >
                        <option>Google Meet</option>
                        <option>Zoom</option>
                        <option>Microsoft Teams</option>
                        <option>WhatsApp</option>
                        <option>Phone call</option>
                        <option>Other</option>
                      </select>

                      <input
                        type="url"
                        placeholder="Meeting URL (optional)"
                        value={interviewForm.meeting_url}
                        onChange={(event) =>
                          setInterviewForm({
                            ...interviewForm,
                            meeting_url: event.target.value,
                          })
                        }
                        className={field}
                      />
                    </div>

                    <textarea
                      rows={3}
                      placeholder="Internal interview message (optional)"
                      value={interviewForm.admin_message}
                      onChange={(event) =>
                        setInterviewForm({
                          ...interviewForm,
                          admin_message: event.target.value,
                        })
                      }
                      className={field}
                    />

                    <textarea
                      rows={3}
                      placeholder="Message to applicant included in interview notification (optional)"
                      value={interviewForm.client_message}
                      onChange={(event) =>
                        setInterviewForm({
                          ...interviewForm,
                          client_message: event.target.value,
                        })
                      }
                      className={field}
                    />

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className={primary}
                      >
                        {loading
                          ? "Saving..."
                          : editingInterviewId
                            ? "Save interview changes"
                            : "Schedule interview"}
                      </button>

                      {editingInterviewId && (
                        <button
                          type="button"
                          className={secondary}
                          onClick={resetInterviewForm}
                        >
                          Cancel editing
                        </button>
                      )}
                    </div>
                  </form>
                </div>

                {/* ALL INTERVIEWS */}

                <div className={panel}>
                  <SectionHeading
                    title="All academy interviews"
                    description={`${trainingInterviews.length} interview record(s).`}
                  />

                  <div className="space-y-3">
                    {trainingInterviews.map((item) => {
                      const applicant = trainingApplications.find(
                        (application) =>
                          application.id === item.application_id
                      );

                      return (
                        <article
                          key={item.id}
                          className="rounded-xl border border-white/[0.08] bg-[#081525] p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold">
                                {applicant?.full_name ||
                                  "Applicant record unavailable"}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {applicant?.application_number ||
                                  item.application_id}
                              </p>

                              <p className="mt-2 text-sm">
                                {formatDate(item.scheduled_at)}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                {item.duration_minutes} minutes ·{" "}
                                {item.meeting_platform}
                              </p>
                            </div>

                            <StatusBadge value={item.status} />
                          </div>

                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              className={secondary}
                              onClick={() => {
                                if (applicant) openApplication(applicant);
                                editInterview(item);
                                window.scrollTo({
                                  top: 0,
                                  behavior: "smooth",
                                });
                              }}
                            >
                              View applicant / edit
                            </button>

                            {item.meeting_url && (
                              <a
                                href={item.meeting_url}
                                target="_blank"
                                rel="noreferrer"
                                className={secondary}
                              >
                                Open meeting ↗
                              </a>
                            )}
                          </div>
                        </article>
                      );
                    })}

                    {trainingInterviews.length === 0 && (
                      <EmptyState title="No academy interviews scheduled yet" />
                    )}
                  </div>
                </div>

                {/* PROGRAMME FORM */}

                <div className={panel}>
                  <SectionHeading
                    title={
                      editingProgramId
                        ? "Edit training programme"
                        : "Create a training programme"
                    }
                    description="Active programmes are available on the public application form."
                    action={
                      editingProgramId ? (
                        <button
                          type="button"
                          className={secondary}
                          onClick={resetProgramForm}
                        >
                          Cancel editing
                        </button>
                      ) : undefined
                    }
                  />

                  <form onSubmit={saveProgram} className="space-y-4">
                    <input
                      required
                      maxLength={160}
                      placeholder="Programme title"
                      value={programForm.title}
                      onChange={(event) =>
                        setProgramForm({
                          ...programForm,
                          title: event.target.value,
                        })
                      }
                      className={field}
                    />

                    <textarea
                      required
                      rows={2}
                      placeholder="Short description"
                      value={programForm.short_description}
                      onChange={(event) =>
                        setProgramForm({
                          ...programForm,
                          short_description: event.target.value,
                        })
                      }
                      className={field}
                    />

                    <textarea
                      required
                      rows={6}
                      placeholder="Full programme description"
                      value={programForm.description}
                      onChange={(event) =>
                        setProgramForm({
                          ...programForm,
                          description: event.target.value,
                        })
                      }
                      className={field}
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <input
                        placeholder="Duration (e.g. 12 weeks)"
                        value={programForm.duration}
                        onChange={(event) =>
                          setProgramForm({
                            ...programForm,
                            duration: event.target.value,
                          })
                        }
                        className={field}
                      />

                      <select
                        value={programForm.level}
                        onChange={(event) =>
                          setProgramForm({
                            ...programForm,
                            level: event.target.value,
                          })
                        }
                        className={field}
                      >
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Advanced</option>
                        <option>All levels</option>
                      </select>

                      <select
                        value={programForm.learning_format}
                        onChange={(event) =>
                          setProgramForm({
                            ...programForm,
                            learning_format: event.target.value,
                          })
                        }
                        className={field}
                      >
                        <option>Online</option>
                        <option>In-person</option>
                        <option>Hybrid</option>
                        <option>Self-paced</option>
                      </select>

                      <input
                        type="number"
                        placeholder="Display order"
                        value={programForm.sort_order}
                        onChange={(event) =>
                          setProgramForm({
                            ...programForm,
                            sort_order: event.target.value,
                          })
                        }
                        className={field}
                      />
                    </div>

                    <textarea
                      rows={2}
                      placeholder="Prerequisites (optional)"
                      value={programForm.prerequisites}
                      onChange={(event) =>
                        setProgramForm({
                          ...programForm,
                          prerequisites: event.target.value,
                        })
                      }
                      className={field}
                    />

                    <textarea
                      rows={5}
                      placeholder={"Syllabus — one topic per line\nIntroduction to programming\nFrontend development\nBackend development"}
                      value={programForm.syllabus}
                      onChange={(event) =>
                        setProgramForm({
                          ...programForm,
                          syllabus: event.target.value,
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
                        : editingProgramId
                          ? "Save programme changes"
                          : "Create programme"}
                    </button>
                  </form>
                </div>

                {/* PROGRAMME LIBRARY */}

                <div className={panel}>
                  <SectionHeading
                    title="Training programme library"
                    description={`${trainingPrograms.length} programme(s) available.`}
                  />

                  <div className="space-y-4">
                    {trainingPrograms.map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-white/[0.08] bg-[#081525] p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-bold">
                              {item.title}
                            </h3>

                            <p className="mt-1 text-sm text-slate-400">
                              {item.duration} · {item.level} ·{" "}
                              {item.learning_format}
                            </p>
                          </div>

                          <StatusBadge
                            value={item.active ? "active" : "inactive"}
                          />
                        </div>

                        <p className="mt-3 text-sm text-slate-300">
                          {item.short_description}
                        </p>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-400">
                          {item.description}
                        </p>

                        {item.prerequisites && (
                          <p className="mt-3 text-sm text-slate-400">
                            Prerequisites: {item.prerequisites}
                          </p>
                        )}

                        {Array.isArray(item.syllabus) &&
                          item.syllabus.length > 0 && (
                            <div className="mt-4">
                              <p className="text-xs uppercase tracking-wider text-slate-500">
                                Syllabus
                              </p>

                              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                                {item.syllabus.map((topic, index) => (
                                  <li
                                    key={`${item.id}-${index}`}
                                    className="text-sm text-slate-300"
                                  >
                                    <span className="mr-2 text-blue-400">
                                      •
                                    </span>
                                    {topic}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                        <p className="mt-4 text-xs text-slate-500">
                          {
                            trainingApplications.filter(
                              (application) =>
                                application.programme_id === item.id
                            ).length
                          }{" "}
                          application(s)
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            className={secondary}
                            onClick={() => editProgram(item)}
                          >
                            Edit programme
                          </button>

                          <button
                            type="button"
                            className={secondary}
                            onClick={() => toggleProgram(item)}
                          >
                            {item.active ? "Deactivate" : "Activate"}
                          </button>

                          <button
                            type="button"
                            className={danger}
                            onClick={() => deleteProgram(item)}
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}

                    {trainingPrograms.length === 0 && (
                      <EmptyState title="No training programmes created yet" />
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* PAYMENTS */}

            {tab === "payments" && (
              <div className="space-y-5">
                <div className={panel}>
                  <SectionHeading
                    title="Payment management"
                    description="Manage payment records and payment reports from your existing payment management module."
                  />

                  <PaymentManagement
                    adminId={adminId}
                    appointments={appointments}
                    enquiries={enquiries}
                    applications={trainingApplications}
                    services={services}
                  />
                </div>
              </div>
            )}

            <footer className="mt-10 border-t border-white/[0.07] pt-5 text-center text-xs text-slate-600">
              MOSCO DEVELOPER · ADMIN CONTROL CENTER
            </footer>
          </div>
        </section>
      </div>
    </main>
  );
  }
