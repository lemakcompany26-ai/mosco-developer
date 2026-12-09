
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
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
  syllabus: string[];
};

type Application = {
  full_name: string;
  email: string;
  phone: string;
  whatsapp: string;
  country: string;
  city: string;
  programme_id: string;
  education_level: string;
  current_occupation: string;
  experience_level: string;
  previous_experience: string;
  learning_goals: string;
  motivation: string;
  weekly_availability: string;
  preferred_schedule: string;
  interview_preference: string;
  timezone: string;
  portfolio_url: string;
};

const initialForm: Application = {
  full_name: "",
  email: "",
  phone: "",
  whatsapp: "",
  country: "",
  city: "",
  programme_id: "",
  education_level: "",
  current_occupation: "",
  experience_level: "",
  previous_experience: "",
  learning_goals: "",
  motivation: "",
  weekly_availability: "",
  preferred_schedule: "",
  interview_preference: "video",
  timezone: "",
  portfolio_url: ""
};

const steps = [
  "Personal Information",
  "Contact & Location",
  "Choose Your Training",
  "Education & Occupation",
  "Experience & Skills",
  "Learning Goals",
  "Your Motivation",
  "Availability",
  "Interview Preferences",
  "Review & Submit"
];

export default function TrainingsPage() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [form, setForm] = useState(initialForm);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadPrograms() {
      const { data, error } = await supabase
        .from("training_programs")
        .select("*")
        .eq("active", true)
        .order("sort_order", { ascending: true });

      if (error) {
        setError("Unable to load training programmes. Please refresh.");
      } else {
        setPrograms((data || []) as Program[]);
      }

      setLoading(false);
    }

    loadPrograms();
  }, []);

  function update<K extends keyof Application>(
    key: K,
    value: Application[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value
    }));
  }

  function validateStep() {
    const required: Record<number, (keyof Application)[]> = {
      0: ["full_name", "email"],
      1: ["phone", "country"],
      2: ["programme_id"],
      3: ["education_level"],
      4: ["experience_level"],
      5: ["learning_goals"],
      6: ["motivation"],
      7: ["weekly_availability", "preferred_schedule"],
      8: ["interview_preference"]
    };

    const fields = required[step] || [];

    for (const field of fields) {
      if (!String(form[field] || "").trim()) {
        setError("Please complete all required fields before continuing.");
        return false;
      }
    }

    if (step === 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return false;
    }

    setError("");
    return true;
  }

  function nextStep() {
    if (!validateStep()) return;
    setStep((previous) => Math.min(previous + 1, 9));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function previousStep() {
    setError("");
    setStep((previous) => Math.max(previous - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!consent) {
      setError("Please agree to the application and communication terms.");
      return;
    }

    if (!form.portfolio_url.trim() && form.experience_level === "Experienced") {
      // A portfolio is optional even for experienced applicants.
    }

    setSubmitting(true);

    const { data, error } = await supabase
      .from("training_applications")
      .insert({
        ...form,
        whatsapp: form.whatsapp || null,
        city: form.city || null,
        current_occupation: form.current_occupation || null,
        previous_experience: form.previous_experience || null,
        timezone: form.timezone || null,
        portfolio_url: form.portfolio_url || null,
        answers: { ...form, consent_given: consent }
      })
      .select("application_number")
      .single();

    if (error) {
      console.error("Training application error:", error);
      setError(
        "We could not submit your application. Please check your information and try again."
      );
      setSubmitting(false);
      return;
    }

    setSuccess(data.application_number);
    setForm(initialForm);
    setStep(0);
    setConsent(false);
    setSubmitting(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function Field({
    label,
    value,
    onChange,
    placeholder,
    required = false,
    type = "text"
  }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    required?: boolean;
    type?: string;
  }) {
    return (
      <label className="training-field">
        <span>{label}{required ? " *" : ""}</span>
        <input
          type={type}
          value={value}
          required={required}
          placeholder={placeholder || ""}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    );
  }

  function TextField({
    label,
    value,
    onChange,
    placeholder
  }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
  }) {
    return (
      <label className="training-field">
        <span>{label} *</span>
        <textarea
          value={value}
          required
          rows={5}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    );
  }

  function SelectField({
    label,
    value,
    onChange,
    options
  }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: string[];
  }) {
    return (
      <label className="training-field">
        <span>{label} *</span>
        <select
          value={value}
          required
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">Select an option</option>
          {options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </label>
    );
  }

  if (success) {
    return (
      <main className="training-page">
        <section className="training-success">
          <div className="training-success-icon">✓</div>
          <p className="training-eyebrow">APPLICATION RECEIVED</p>
          <h1>Thank you for applying!</h1>
          <p>
            Your MOSCO DEVELOPER training application
            has been submitted successfully.
          </p>
          <div className="training-reference">
            Application Reference: <strong>{success}</strong>
          </div>
          <p>
            Keep your reference number. Our team will review
            your application and contact you about the next steps.
          </p>
          <Link href="/" className="training-primary-button">
            Return Home
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="training-page">
      <section className="training-hero">
        <span className="training-eyebrow">
          MOSCO DEVELOPER ACADEMY
        </span>
        <h1>
          Learn. Build.
          <br />
          <span>Become a Developer.</span>
        </h1>
        <p>
          Practical technology training designed to help
          learners develop real-world digital skills,
          build projects and grow their careers.
        </p>
        <a href="#programmes" className="training-primary-button">
          Explore Programmes ↓
        </a>
      </section>

      <section className="training-section" id="programmes">
        <div className="training-section-heading">
          <span className="training-eyebrow">OUR LEARNING PATHS</span>
          <h2>Choose your training programme.</h2>
          <p>
            Explore our ten learning paths and find the
            programme that matches your goals.
          </p>
        </div>

        {loading ? (
          <p>Loading programmes...</p>
        ) : (
          <div className="training-program-grid">
            {programs.map((program, index) => (
              <article className="training-program-card" key={program.id}>
                <span className="training-program-number">
                  {(index + 1).toString().padStart(2, "0")}
                </span>
                <h3>{program.title}</h3>
                <p>{program.short_description}</p>
                <div className="training-program-meta">
                  <span>{program.duration}</span>
                  <span>{program.level}</span>
                  <span>{program.learning_format}</span>
                </div>
                <a
                  href="#apply"
                  className="training-text-link"
                  onClick={() => update("programme_id", program.id)}
                >
                  Apply for this programme ↗
                </a>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="training-section training-application" id="apply">
        <div className="training-section-heading">
          <span className="training-eyebrow">APPLICATION FORM</span>
          <h2>Start your learning journey.</h2>
          <p>
            Complete all ten steps. Your information will
            be sent securely to our admissions team.
          </p>
        </div>

        <div className="training-form-card">
          <div className="training-progress-heading">
            <span>Step {step + 1} of 10</span>
            <span>{steps[step]}</span>
          </div>

          <div className="training-progress">
            <div style={{ width: `${((step + 1) / 10) * 100}%` }} />
          </div>

          <div className="training-step-list">
            {steps.map((item, index) => (
              <span
                key={item}
                className={index === step ? "active" : index < step ? "done" : ""}
              >
                {index + 1}
              </span>
            ))}
          </div>

          <form onSubmit={submitApplication}>
            {step === 0 && (
              <div className="training-form-step">
                <h3>Let's get to know you.</h3>
                <Field
                  label="Full name"
                  value={form.full_name}
                  onChange={(v) => update("full_name", v)}
                  required
                />
                <Field
                  label="Email address"
                  type="email"
                  value={form.email}
                  onChange={(v) => update("email", v)}
                  required
                />
              </div>
            )}

            {step === 1 && (
              <div className="training-form-step">
                <h3>How can we reach you?</h3>
                <Field
                  label="Phone number"
                  value={form.phone}
                  onChange={(v) => update("phone", v)}
                  required
                />
                <Field
                  label="WhatsApp number"
                  value={form.whatsapp}
                  onChange={(v) => update("whatsapp", v)}
                />
                <Field
                  label="Country"
                  value={form.country}
                  onChange={(v) => update("country", v)}
                  required
                />
                <Field
                  label="City"
                  value={form.city}
                  onChange={(v) => update("city", v)}
                />
              </div>
            )}

            {step === 2 && (
              <div className="training-form-step">
                <h3>Choose your programme.</h3>
                <label className="training-field">
                  <span>Training programme *</span>
                  <select
                    value={form.programme_id}
                    required
                    onChange={(e) => update("programme_id", e.target.value)}
                  >
                    <option value="">Select training</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </label>
                {programs.find(p => p.id === form.programme_id) && (
                  <div className="training-selected-program">
                    <strong>
                      {programs.find(p => p.id === form.programme_id)?.title}
                    </strong>
                    <p>
                      {programs.find(p => p.id === form.programme_id)?.description}
                    </p>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="training-form-step">
                <h3>Tell us about your education.</h3>
                <SelectField
                  label="Highest education level"
                  value={form.education_level}
                  onChange={(v) => update("education_level", v)}
                  options={[
                    "Secondary school",
                    "Diploma",
                    "Undergraduate",
                    "Bachelor's degree",
                    "Master's degree",
                    "Other"
                  ]}
                />
                <Field
                  label="Current occupation"
                  value={form.current_occupation}
                  onChange={(v) => update("current_occupation", v)}
                  placeholder="Student, employed, entrepreneur..."
                />
              </div>
            )}

            {step === 4 && (
              <div className="training-form-step">
                <h3>What is your current skill level?</h3>
                <SelectField
                  label="Experience level"
                  value={form.experience_level}
                  onChange={(v) => update("experience_level", v)}
                  options={[
                    "Complete Beginner",
                    "Beginner",
                    "Intermediate",
                    "Experienced"
                  ]}
                />
                <TextField
                  label="Previous experience"
                  value={form.previous_experience}
                  onChange={(v) => update("previous_experience", v)}
                  placeholder="Tell us about any relevant experience, tools or projects."
                />
              </div>
            )}

            {step === 5 && (
              <div className="training-form-step">
                <h3>What do you want to learn?</h3>
                <TextField
                  label="Your learning goals"
                  value={form.learning_goals}
                  onChange={(v) => update("learning_goals", v)}
                  placeholder="What skills do you want to gain from this programme?"
                />
              </div>
            )}

            {step === 6 && (
              <div className="training-form-step">
                <h3>Why are you applying?</h3>
                <TextField
                  label="Your motivation"
                  value={form.motivation}
                  onChange={(v) => update("motivation", v)}
                  placeholder="Tell us why you want to join MOSCO DEVELOPER training."
                />
              </div>
            )}

            {step === 7 && (
              <div className="training-form-step">
                <h3>Let's plan your learning schedule.</h3>
                <SelectField
                  label="Weekly availability"
                  value={form.weekly_availability}
                  onChange={(v) => update("weekly_availability", v)}
                  options={[
                    "1–3 hours",
                    "4–6 hours",
                    "7–10 hours",
                    "11–15 hours",
                    "More than 15 hours"
                  ]}
                />
                <SelectField
                  label="Preferred schedule"
                  value={form.preferred_schedule}
                  onChange={(v) => update("preferred_schedule", v)}
                  options={[
                    "Weekday mornings",
                    "Weekday afternoons",
                    "Weekday evenings",
                    "Weekends",
                    "Flexible"
                  ]}
                />
              </div>
            )}

            {step === 8 && (
              <div className="training-form-step">
                <h3>Interview preferences.</h3>
                <SelectField
                  label="Preferred interview method"
                  value={form.interview_preference}
                  onChange={(v) => update("interview_preference", v)}
                  options={[
                    "video",
                    "phone",
                    "chat"
                  ]}
                />
                <Field
                  label="Your timezone"
                  value={form.timezone}
                  onChange={(v) => update("timezone", v)}
                  placeholder="Example: Africa/Lagos or America/New_York"
                />
              </div>
            )}

            {step === 9 && (
              <div className="training-form-step">
                <h3>Review your application.</h3>
                <div className="training-review">
                  <p><strong>Name:</strong> {form.full_name}</p>
                  <p><strong>Email:</strong> {form.email}</p>
                  <p><strong>Country:</strong> {form.country}</p>
                  <p>
                    <strong>Programme:</strong>{" "}
                    {programs.find(p => p.id === form.programme_id)?.title}
                  </p>
                  <p><strong>Education:</strong> {form.education_level}</p>
                  <p><strong>Experience:</strong> {form.experience_level}</p>
                  <p><strong>Availability:</strong> {form.weekly_availability}</p>
                  <p><strong>Schedule:</strong> {form.preferred_schedule}</p>
                  <p><strong>Interview:</strong> {form.interview_preference}</p>
                </div>
                <Field
                  label="Portfolio or LinkedIn link (optional)"
                  value={form.portfolio_url}
                  onChange={(v) => update("portfolio_url", v)}
                  placeholder="https://..."
                />
                <label className="training-consent">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  <span>
                    I confirm that the information provided is accurate
                    and agree to be contacted about this training application.
                  </span>
                </label>
              </div>
            )}

            {error && <p className="training-error">{error}</p>}

            <div className="training-form-actions">
              {step > 0 && (
                <button
                  type="button"
                  className="training-secondary-button"
                  onClick={previousStep}
                >
                  ← Previous
                </button>
              )}

              {step < 9 ? (
                <button
                  type="button"
                  className="training-primary-button"
                  onClick={nextStep}
                >
                  Continue to Next Step →
                </button>
              ) : (
                <button
                  type="submit"
                  className="training-primary-button"
                  disabled={submitting || !consent}
                >
                  {submitting ? "Submitting..." : "Submit Application →"}
                </button>
              )}
            </div>
          </form>
        </div>
      </section>

      <section className="training-section training-interview-info">
        <span className="training-eyebrow">WHAT HAPPENS NEXT?</span>
        <h2>Your application journey.</h2>
        <div className="training-next-grid">
          <article><strong>01</strong><h3>Apply</h3><p>Submit your ten-step application.</p></article>
          <article><strong>02</strong><h3>Review</h3><p>Our team evaluates your application.</p></article>
          <article><strong>03</strong><h3>Interview</h3><p>Selected applicants receive interview details.</p></article>
          <article><strong>04</strong><h3>Admission</h3><p>Receive your training decision and next steps.</p></article>
        </div>
      </section>
    </main>
  );
}
