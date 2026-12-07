
"use client";

import { FormEvent, useState } from "react";

const initialForm = {
  full_name: "",
  email: "",
  whatsapp: "",
  project_type: "",
  delivery_date: "",
  budget: "",
  project_details: "",
  website: "",
};

export default function ProjectRequestForm() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  function updateField(
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const response = await fetch("/api/project-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Submission failed.");
      }

      setSuccess(true);
      setMessage(
        "Your project request has been received. MOSCO Developer will contact you."
      );
      setForm(initialForm);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="project-request section" id="project-request">
      <div className="section-label">07 / START A PROJECT</div>

      <div className="request-heading">
        <h2>
          Have a project in mind?
          <br />
          <span className="blue">Let's make it happen.</span>
        </h2>
        <p>
          Tell me what you want to build, your expected delivery date
          and the details of your idea. I'll review your request and
          get back to you.
        </p>
      </div>

      <form className="project-form" onSubmit={submitForm}>
        <div className="form-grid">
          <label>
            Your full name *
            <input
              name="full_name"
              value={form.full_name}
              onChange={updateField}
              placeholder="Enter your name"
              maxLength={100}
              autoComplete="name"
              required
            />
          </label>

          <label>
            Email address *
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              placeholder="you@example.com"
              maxLength={254}
              autoComplete="email"
              required
            />
          </label>

          <label>
            WhatsApp number
            <input
              name="whatsapp"
              type="tel"
              value={form.whatsapp}
              onChange={updateField}
              placeholder="+234..."
              maxLength={30}
            />
          </label>

          <label>
            Type of project *
            <select
              name="project_type"
              value={form.project_type}
              onChange={updateField}
              required
            >
              <option value="">Choose a service</option>
              <option>Business website</option>
              <option>E-commerce website</option>
              <option>Full-stack web application</option>
              <option>Mobile application</option>
              <option>Backend and API development</option>
              <option>Payment integration</option>
              <option>Website redesign</option>
              <option>Other</option>
            </select>
          </label>

          <label>
            Preferred delivery date *
            <input
              name="delivery_date"
              type="date"
              value={form.delivery_date}
              onChange={updateField}
              min={new Date().toISOString().slice(0, 10)}
              required
            />
          </label>

          <label>
            Estimated budget
            <select
              name="budget"
              value={form.budget}
              onChange={updateField}
            >
              <option value="">Select a budget</option>
              <option>Below $100</option>
              <option>$100 – $500</option>
              <option>$500 – $1,000</option>
              <option>$1,000 – $2,500</option>
              <option>$2,500 – $5,000</option>
              <option>$5,000+</option>
              <option>Let's discuss</option>
            </select>
          </label>
        </div>

        <label className="details-label">
          Explain your project in full *
          <textarea
            name="project_details"
            value={form.project_details}
            onChange={updateField}
            placeholder="Describe your idea, required features, target audience, design preferences and any important information..."
            rows={7}
            maxLength={5000}
            required
          />
          <span className="character-count">
            {form.project_details.length}/5000
          </span>
        </label>

        <label className="honeypot" aria-hidden="true">
          Leave this field empty
          <input
            name="website"
            value={form.website}
            onChange={updateField}
            tabIndex={-1}
            autoComplete="off"
          />
        </label>

        <button className="button primary submit-project" disabled={loading}>
          {loading ? "Submitting..." : "Submit Project Request ↗"}
        </button>

        {message && (
          <p
            className={`form-message ${success ? "success" : "error"}`}
            role="status"
          >
            {message}
          </p>
        )}
      </form>
    </section>
  );
}
