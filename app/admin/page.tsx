
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import { supabase } from "../../lib/supabase-browser";

type Tab =
  | "overview"
  | "enquiries"
  | "projects"
  | "testimonials"
  | "reviews";

type Enquiry = {
  id: string;
  full_name: string;
  email: string;
  whatsapp: string | null;
  project_type: string;
  delivery_date: string;
  budget: string | null;
  project_details: string;
  status: string;
  created_at: string;
};

type Project = {
  id: string;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  status: string;
  live_url: string | null;
};

type Testimonial = {
  id: string;
  client_name: string;
  location: string;
  video_url: string;
  storage_path: string | null;
  is_published: boolean;
};

type Review = {
  id: string;
  client_name: string;
  location: string;
  rating: number;
  is_published: boolean;
  created_at: string;
};

const ADMIN_EMAIL = "developer.mosco.dev@gmail.com";
const ADMIN_UID = "cbb8fb90-ba88-4f37-a187-b9cede07528b";

export default function AdminPage() {
  const [userEmail, setUserEmail] = useState("");
  const [adminId, setAdminId] = useState("");
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);

  const [tab, setTab] = useState<Tab>("overview");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [linkSent, setLinkSent] = useState(false);

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const [email, setEmail] = useState(ADMIN_EMAIL);

  const [projectForm, setProjectForm] = useState({
    title: "",
    category: "",
    description: "",
    technologies: "",
    status: "In development",
    live_url: "",
  });

  const [clientName, setClientName] = useState("");
  const [clientLocation, setClientLocation] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);

  // Load dashboard records.
  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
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
        setError(`Dashboard data error: ${failed.error.message}`);
        return;
      }

      setEnquiries(e.data || []);
      setProjects(p.data || []);
      setTestimonials(t.data || []);
      setReviews(r.data || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Verify the signed-in account against the authorized admin table.
  const verifyAdmin = useCallback(
    async (userId: string, userEmailAddress: string) => {
      setChecking(true);
      setError("");

      const normalizedEmail = userEmailAddress.trim().toLowerCase();

      if (
        userId !== ADMIN_UID ||
        normalizedEmail !== ADMIN_EMAIL
      ) {
        await supabase.auth.signOut();
        setAdminId("");
        setUserEmail("");
        setError("This email or account is not authorized.");
        setChecking(false);
        return;
      }

      const { data, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id, email")
        .eq("user_id", userId)
        .eq("email", ADMIN_EMAIL)
        .maybeSingle();

      if (adminError) {
        setAdminId("");
        setUserEmail("");
        setError(
          `Administrator verification failed: ${adminError.message}`
        );
        setChecking(false);
        return;
      }

      if (!data) {
        await supabase.auth.signOut();
        setAdminId("");
        setUserEmail("");
        setError(
          "Your email is verified, but your account is not registered in admin_users."
        );
        setChecking(false);
        return;
      }

      setAdminId(userId);
      setUserEmail(normalizedEmail);
      setChecking(false);

      await loadDashboard();
    },
    [loadDashboard]
  );

  // Detect an existing session or a successful Magic Link return.
  useEffect(() => {
    let active = true;

    async function checkExistingSession() {
      try {
        const { data, error: sessionError } =
          await supabase.auth.getSession();

        if (!active) return;

        if (sessionError) {
          setError(sessionError.message);
          setChecking(false);
          return;
        }

        if (data.session?.user) {
          await verifyAdmin(
            data.session.user.id,
            data.session.user.email || ""
          );
        } else {
          setChecking(false);
        }
      } catch {
        if (active) {
          setError("Unable to check your login session.");
          setChecking(false);
        }
      }
    }

    void checkExistingSession();

    const { data: listener } =
      supabase.auth.onAuthStateChange((event, session) => {
        if (!active) return;

        if (
          event === "SIGNED_IN" ||
          event === "TOKEN_REFRESHED"
        ) {
          if (session?.user) {
            // Run the database query outside the auth callback.
            window.setTimeout(() => {
              if (active) {
                void verifyAdmin(
                  session.user.id,
                  session.user.email || ""
                );
              }
            }, 0);
          }
        }

        if (event === "SIGNED_OUT") {
          setAdminId("");
          setUserEmail("");
          setChecking(false);
        }
      });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [verifyAdmin]);

  // Request a Supabase Magic Link.
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setNotice("");
    setLinkSent(false);

    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedEmail !== ADMIN_EMAIL) {
      setError("Only the authorized administrator email can sign in.");
      return;
    }

    setLoading(true);

    try {
      const { error: loginError } =
        await supabase.auth.signInWithOtp({
          email: normalizedEmail,
          options: {
            shouldCreateUser: false,
            emailRedirectTo: `${window.location.origin}/admin`,
          },
        });

      if (loginError) {
        setError(loginError.message);
      } else {
        setLinkSent(true);
        setNotice(
          "Magic Link sent! Open your Gmail and click the secure sign-in link."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send your sign-in link."
      );
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setAdminId("");
    setUserEmail("");
    setNotice("");
    setError("You have signed out.");
  }

  async function updateEnquiry(id: string, status: string) {
    const { error } = await supabase
      .from("project_enquiries")
      .update({ status })
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setNotice("Project enquiry updated.");
    await loadDashboard();
  }

  async function addProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const { error } = await supabase
      .from("portfolio_projects")
      .insert({
        title: projectForm.title.trim(),
        category: projectForm.category.trim(),
        description: projectForm.description.trim(),
        technologies: projectForm.technologies
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        status: projectForm.status,
        live_url: projectForm.live_url.trim() || null,
      });

    if (error) {
      setError(error.message);
      return;
    }

    setProjectForm({
      title: "",
      category: "",
      description: "",
      technologies: "",
      status: "In development",
      live_url: "",
    });

    setNotice("Portfolio project added.");
    await loadDashboard();
  }

  async function deleteProject(id: string) {
    if (!window.confirm("Delete this portfolio project?")) return;

    const { error } = await supabase
      .from("portfolio_projects")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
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
      setError("Choose a video first.");
      return;
    }

    if (!videoFile.type.startsWith("video/")) {
      setError("Please choose a video file.");
      return;
    }

    if (videoFile.size > 50 * 1024 * 1024) {
      setError("The video must be 50 MB or smaller.");
      return;
    }

    setLoading(true);

    const safeName = videoFile.name.replace(
      /[^a-zA-Z0-9.-]/g,
      "-"
    );

    const storagePath =
      `${adminId}/${Date.now()}-${safeName}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from("client-testimonials")
        .upload(storagePath, videoFile, {
          contentType: videoFile.type,
          upsert: false,
        });

      if (uploadError) {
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
          storage_path: storagePath,
          is_published: true,
        });

      if (insertError) {
        await supabase.storage
          .from("client-testimonials")
          .remove([storagePath]);

        setError(insertError.message);
        return;
      }

      setClientName("");
      setClientLocation("");
      setVideoFile(null);

      setNotice("Video testimonial uploaded and published.");
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Video upload failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function toggleTestimonial(item: Testimonial) {
    const { error } = await supabase
      .from("video_testimonials")
      .update({ is_published: !item.is_published })
      .eq("id", item.id);

    if (error) {
      setError(error.message);
    } else {
      await loadDashboard();
    }
  }

  async function deleteTestimonial(item: Testimonial) {
    if (!window.confirm("Delete this video testimonial?")) return;

    const { error } = await supabase
      .from("video_testimonials")
      .delete()
      .eq("id", item.id);

    if (error) {
      setError(error.message);
      return;
    }

    if (item.storage_path) {
      const { error: storageError } = await supabase.storage
        .from("client-testimonials")
        .remove([item.storage_path]);

      if (storageError) {
        setError(
          `Record deleted, but video storage cleanup failed: ${storageError.message}`
        );
      }
    }

    setNotice("Testimonial deleted.");
    await loadDashboard();
  }

  async function toggleReview(item: Review) {
    const { error } = await supabase
      .from("client_reviews")
      .update({ is_published: !item.is_published })
      .eq("id", item.id);

    if (error) {
      setError(error.message);
    } else {
      await loadDashboard();
    }
  }

  async function deleteReview(id: string) {
    if (!window.confirm("Delete this review?")) return;

    const { error } = await supabase
      .from("client_reviews")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setNotice("Review deleted.");
    await loadDashboard();
  }

  // Loading screen.
  if (checking) {
    return (
      <div className="admin-loading">
        Checking administrator access...
      </div>
    );
  }

  // Magic Link login screen.
  if (!adminId) {
    return (
      <main className="admin-login-page">
        <form className="admin-login-card" onSubmit={login}>
          <div className="admin-logo">M</div>

          <p className="admin-kicker">MOSCO DEVELOPER</p>

          <h1>Admin Dashboard</h1>

          <p className="admin-muted">
            Secure administrator access. Request a Magic Link
            to sign in through your email.
          </p>

          <label>Email address</label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Admin email"
            autoComplete="email"
            required
          />

          <button
            className="admin-primary"
            disabled={loading || linkSent}
          >
            {loading
              ? "Sending secure link..."
              : linkSent
                ? "Link sent ✓"
                : "Send Magic Link →"}
          </button>

          {error && (
            <p className="admin-error">{error}</p>
          )}

          {linkSent && (
            <div className="admin-muted">
              <p>{notice}</p>
              <p>
                Check your inbox and spam folder. The link
                expires after the configured Supabase expiry.
              </p>
              <button
                type="button"
                className="admin-refresh"
                onClick={() => {
                  setLinkSent(false);
                  setNotice("");
                }}
              >
                Request another link
              </button>
            </div>
          )}

          {!linkSent && notice && (
            <p className="admin-muted">{notice}</p>
          )}

          <a href="/" className="admin-back">
            ← Back to website
          </a>
        </form>
      </main>
    );
  }

  // Authorized administrator dashboard.
  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a href="/" className="admin-brand">
          <span className="admin-logo">M</span>
          <span>
            MOSCO<span className="blue">DEV.</span>
          </span>
        </a>

        <p className="admin-menu-label">WORKSPACE</p>

        {(
          [
            ["overview", "◫", "Overview"],
            ["enquiries", "▤", "Project enquiries"],
            ["projects", "▦", "Portfolio projects"],
            ["testimonials", "▷", "Video testimonials"],
            ["reviews", "★", "Client reviews"],
          ] as [Tab, string, string][]
        ).map(([key, icon, label]) => (
          <button
            key={key}
            className={`admin-nav-item ${
              tab === key ? "active" : ""
            }`}
            onClick={() => setTab(key)}
          >
            <span>{icon}</span>
            {label}
          </button>
        ))}

        <div className="admin-sidebar-bottom">
          <span className="admin-user-email">
            {userEmail}
          </span>

          <button
            className="admin-logout"
            onClick={logout}
          >
            Sign out ↗
          </button>

          <a href="/" className="admin-back">
            View website ↗
          </a>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-kicker">
              MOSCO DEVELOPER / CONTROL CENTER
            </p>

            <h1>
              {tab === "overview" && "Dashboard overview"}
              {tab === "enquiries" && "Project enquiries"}
              {tab === "projects" && "Portfolio manager"}
              {tab === "testimonials" && "Video testimonials"}
              {tab === "reviews" && "Client reviews"}
            </h1>
          </div>

          <button
            className="admin-refresh"
            onClick={loadDashboard}
          >
            ↻ Refresh
          </button>
        </header>

        {error && (
          <div className="admin-alert error">
            {error}
          </div>
        )}

        {notice && (
          <div className="admin-alert success">
            {notice}
          </div>
        )}

        {loading && (
          <p className="admin-muted">Loading...</p>
        )}

        {tab === "overview" && (
          <>
            <div className="admin-stat-grid">
              <div className="admin-stat">
                <span>Total enquiries</span>
                <strong>{enquiries.length}</strong>
                <small>Project requests received</small>
              </div>

              <div className="admin-stat">
                <span>New enquiries</span>
                <strong>
                  {enquiries.filter(
                    (x) => x.status === "new"
                  ).length}
                </strong>
                <small>Awaiting your review</small>
              </div>

              <div className="admin-stat">
                <span>Portfolio projects</span>
                <strong>{projects.length}</strong>
                <small>Projects in your portfolio</small>
              </div>

              <div className="admin-stat">
                <span>Video testimonials</span>
                <strong>{testimonials.length}</strong>
                <small>Client stories uploaded</small>
              </div>

              <div className="admin-stat">
                <span>Client reviews</span>
                <strong>{reviews.length}</strong>
                <small>Ratings submitted</small>
              </div>
            </div>

            <div className="admin-panel">
              <h2>Latest project requests</h2>

              {enquiries.slice(0, 5).map((item) => (
                <div
                  className="admin-list-row"
                  key={item.id}
                >
                  <div>
                    <strong>{item.full_name}</strong>
                    <p>
                      {item.project_type} · {item.email}
                    </p>
                  </div>

                  <span
                    className={`status-pill ${item.status}`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}

              {enquiries.length === 0 && (
                <p className="admin-muted">
                  No project requests received yet.
                </p>
              )}
            </div>
          </>
        )}

        {tab === "enquiries" && (
          <div className="admin-panel">
            <h2>All project requests</h2>

            {enquiries.map((item) => (
              <article
                className="admin-record"
                key={item.id}
              >
                <div className="admin-record-heading">
                  <div>
                    <h3>{item.full_name}</h3>
                    <span>
                      {item.email} ·{" "}
                      {item.whatsapp ||
                        "No WhatsApp provided"}
                    </span>
                  </div>

                  <select
                    value={item.status}
                    onChange={(e) =>
                      updateEnquiry(
                        item.id,
                        e.target.value
                      )
                    }
                  >
                    <option value="new">New</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="accepted">Accepted</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="admin-detail-grid">
                  <p>
                    <b>Project:</b> {item.project_type}
                  </p>
                  <p>
                    <b>Delivery:</b> {item.delivery_date}
                  </p>
                  <p>
                    <b>Budget:</b>{" "}
                    {item.budget || "Not specified"}
                  </p>
                  <p>
                    <b>Received:</b>{" "}
                    {new Date(
                      item.created_at
                    ).toLocaleString()}
                  </p>
                </div>

                <p className="admin-description">
                  {item.project_details}
                </p>
              </article>
            ))}

            {enquiries.length === 0 && (
              <p className="admin-muted">
                No enquiries yet.
              </p>
            )}
          </div>
        )}

        {tab === "projects" && (
          <>
            <form
              className="admin-panel admin-form"
              onSubmit={addProject}
            >
              <h2>Add a portfolio project</h2>

              <div className="admin-form-grid">
                <input
                  placeholder="Project name"
                  value={projectForm.title}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      title: e.target.value,
                    })
                  }
                  required
                />

                <input
                  placeholder="Category"
                  value={projectForm.category}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      category: e.target.value,
                    })
                  }
                  required
                />

                <input
                  placeholder="Technologies, separated by commas"
                  value={projectForm.technologies}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      technologies: e.target.value,
                    })
                  }
                />

                <select
                  value={projectForm.status}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      status: e.target.value,
                    })
                  }
                >
                  <option>In development</option>
                  <option>Completed</option>
                  <option>Project kickoff</option>
                  <option>Live</option>
                </select>

                <input
                  placeholder="Live project URL (optional)"
                  type="url"
                  value={projectForm.live_url}
                  onChange={(e) =>
                    setProjectForm({
                      ...projectForm,
                      live_url: e.target.value,
                    })
                  }
                />
              </div>

              <textarea
                placeholder="Describe the project..."
                value={projectForm.description}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    description: e.target.value,
                  })
                }
                required
              />

              <button className="admin-primary">
                Save project
              </button>
            </form>

            <div className="admin-panel">
              <h2>Saved portfolio projects</h2>

              {projects.map((project) => (
                <div
                  className="admin-list-row"
                  key={project.id}
                >
                  <div>
                    <strong>{project.title}</strong>
                    <p>
                      {project.category} · {project.status}
                    </p>
                  </div>

                  <button
                    className="admin-danger"
                    onClick={() =>
                      deleteProject(project.id)
                    }
                  >
                    Delete
                  </button>
                </div>
              ))}

              {projects.length === 0 && (
                <p className="admin-muted">
                  No projects added yet.
                </p>
              )}
            </div>
          </>
        )}

        {tab === "testimonials" && (
          <>
            <form
              className="admin-panel admin-form"
              onSubmit={uploadTestimonial}
            >
              <h2>Upload a client video</h2>

              <p className="admin-muted">
                Upload genuine client testimonials.
                Add the client's name and location.
              </p>

              <div className="admin-form-grid">
                <input
                  placeholder="Client name"
                  value={clientName}
                  onChange={(e) =>
                    setClientName(e.target.value)
                  }
                  required
                />

                <input
                  placeholder="Client location"
                  value={clientLocation}
                  onChange={(e) =>
                    setClientLocation(e.target.value)
                  }
                  required
                />
              </div>

              <label className="admin-file-label">
                Select video (MP4, WebM or MOV · maximum 50 MB)

                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={(e) =>
                    setVideoFile(
                      e.target.files?.[0] || null
                    )
                  }
                  required
                />
              </label>

              <button
                className="admin-primary"
                disabled={loading}
              >
                {loading
                  ? "Uploading video..."
                  : "Upload and publish video"}
              </button>
            </form>

            <div className="admin-panel">
              <h2>Published and saved testimonials</h2>

              {testimonials.map((item) => (
                <div
                  className="admin-testimonial"
                  key={item.id}
                >
                  <video
                    src={item.video_url}
                    controls
                    preload="metadata"
                  />

                  <div className="admin-list-row">
                    <div>
                      <strong>{item.client_name}</strong>
                      <p>{item.location}</p>

                      <span className="status-pill">
                        {item.is_published
                          ? "Published"
                          : "Hidden"}
                      </span>
                    </div>

                    <div className="admin-actions">
                      <button
                        className="admin-refresh"
                        onClick={() =>
                          toggleTestimonial(item)
                        }
                      >
                        {item.is_published
                          ? "Hide"
                          : "Publish"}
                      </button>

                      <button
                        className="admin-danger"
                        onClick={() =>
                          deleteTestimonial(item)
                        }
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {testimonials.length === 0 && (
                <p className="admin-muted">
                  No video testimonials uploaded yet.
                </p>
              )}
            </div>
          </>
        )}

        {tab === "reviews" && (
          <div className="admin-panel">
            <h2>Moderate client reviews</h2>

            {reviews.map((item) => (
              <div
                className="admin-list-row"
                key={item.id}
              >
                <div>
                  <strong>{item.client_name}</strong>
                  <p>{item.location}</p>

                  <span className="review-rating">
                    {"★".repeat(item.rating)}
                    {"☆".repeat(
                      Math.max(0, 5 - item.rating)
                    )}
                  </span>

                  <p>
                    {item.is_published
                      ? "Published"
                      : "Awaiting approval"}
                  </p>
                </div>

                <div className="admin-actions">
                  <button
                    className="admin-refresh"
                    onClick={() =>
                      toggleReview(item)
                    }
                  >
                    {item.is_published
                      ? "Hide"
                      : "Approve"}
                  </button>

                  <button
                    className="admin-danger"
                    onClick={() =>
                      deleteReview(item.id)
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {reviews.length === 0 && (
              <p className="admin-muted">
                No client reviews submitted yet.
              </p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
