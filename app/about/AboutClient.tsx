
"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";
import { supabase } from "../../lib/supabase-browser";

const projects = [
  {
    name: "LEMAK Connect",
    type: "Full-stack fintech platform",
    description:
      "A major independent development project. I spent approximately eight weeks developing its backend and another nine days building its frontend.",
  },
  {
    name: "MOSCATBILLS",
    type: "Bill payment platform",
    description:
      "One of my early learning projects. It introduced me to the challenges of building and hosting a functional online service.",
  },
  {
    name: "Muhsha's Buildings",
    type: "Business website",
    description:
      "A digital business project included in my development portfolio.",
  },
  {
    name: "Lahmeda Engine Repairs",
    type: "Business website",
    description:
      "A web project focused on presenting an automotive repair business online.",
  },
  {
    name: "MOSCATO Loan",
    type: "Financial services platform",
    description:
      "A digital platform project developed as part of my growing portfolio.",
  },
  {
    name: "Asolad Fabrics & Textiles",
    type: "E-commerce project",
    description:
      "An online retail project focused on fabrics and textile products.",
  },
  {
    name: "Feranmi Labs",
    type: "AI platform",
    description:
      "An AI platform project designed to answer questions and provide digital assistance.",
  },
];

const skills = [
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Supabase",
  "PostgreSQL",
  "REST APIs",
  "Git & GitHub",
  "Payment integrations",
  "Full-stack development",
];

const meetingTypes = [
  { value: "consultation", label: "Consultation" },
  { value: "video_call", label: "Video call" },
  { value: "chat", label: "One-on-one chat" },
  { value: "call", label: "Phone call" },
  { value: "whatsapp_call", label: "WhatsApp call" },
  { value: "whatsapp_chat", label: "WhatsApp chat" },
] as const;

type MeetingType = (typeof meetingTypes)[number]["value"];

const durations = [10, 20, 30, 40, 50, 60, 90, 120, 150, 180];

const today = new Date().toLocaleDateString("en-CA");

export default function AboutClient() {
  const [meetingType, setMeetingType] =
    useState<MeetingType>("consultation");

  const [durationMinutes, setDurationMinutes] = useState(10);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const appointmentPrice = (durationMinutes / 10) * 20;

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setMessage("");
    setSuccess(false);

    const form = event.currentTarget;
    const data = new FormData(form);

    const booking = {
      full_name: String(data.get("full_name") || "").trim(),
      email: String(data.get("email") || "").trim().toLowerCase(),
      whatsapp: String(data.get("whatsapp") || "").trim() || null,
      meeting_type: meetingType,
      duration_minutes: durationMinutes,
      preferred_date: String(data.get("preferred_date") || ""),
      preferred_time: String(data.get("preferred_time") || ""),
      timezone: String(data.get("timezone") || "").trim(),
      subject: String(data.get("subject") || "").trim(),
      message: String(data.get("message") || "").trim() || null,
      status: "pending",
    };

    if (
      !booking.full_name ||
      !booking.email ||
      !booking.preferred_date ||
      !booking.preferred_time ||
      !booking.timezone ||
      !booking.subject
    ) {
      setMessage("Please complete all required fields.");
      setLoading(false);
      return;
    }

    if (booking.preferred_date < today) {
      setMessage("Please choose today or a future date.");
      setLoading(false);
      return;
    }

    if (
      booking.full_name.length < 2 ||
      booking.full_name.length > 100 ||
      booking.email.length > 254 ||
      booking.subject.length > 150 ||
      booking.message && booking.message.length > 3000
    ) {
      setMessage("Please check the length of the information entered.");
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase
        .from("meeting_bookings")
        .insert(booking);

      if (error) throw error;

      setSuccess(true);
      setMessage(
        `Your ${durationMinutes}-minute appointment request has been received. The estimated fee is $${appointmentPrice.toFixed(
          2
        )} USD. I will review your request and send confirmation and manual payment instructions.`
      );

      form.reset();
      setMeetingType("consultation");
      setDurationMinutes(10);
    } catch (error) {
      console.error("Booking error:", error);

      setSuccess(false);
      setMessage(
        "We could not submit your request. Please try again or contact me through WhatsApp."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#07111f] text-white">
      {/* 1. MY STORY */}
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-20 md:pt-28">
        <div className="grid items-center gap-14 md:grid-cols-2">
          <div>
            <p className="mb-5 font-mono text-sm uppercase tracking-[.3em] text-blue-400">
              Beyond the code
            </p>

            <h1 className="text-5xl font-black leading-tight md:text-7xl">
              My story.
              <span className="block text-blue-500">
                My journey.
              </span>
              My purpose.
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-9 text-slate-300">
              I am MOSCO, an independent software developer from
              Oyo State, Nigeria. My journey into technology
              started with curiosity, determination and a decision
              to keep learning even when the journey was difficult.
            </p>

            <p className="mt-5 max-w-xl leading-8 text-slate-400">
              I believe that where you start does not have to
              determine where you finish. With consistency,
              courage and a willingness to learn, ordinary ideas
              can become meaningful digital products.
            </p>

            <a
              href="#meeting"
              className="mt-9 inline-flex rounded-xl bg-blue-600 px-7 py-4 font-bold transition hover:bg-blue-500"
            >
              Let's talk about your project
            </a>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -inset-4 rounded-[2rem] bg-blue-600/20 blur-2xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#101e31] p-3">
              <Image
                src="/file_000000004c7481f4b0cf928aacca08cb.png"
                alt="MOSCO Developer portrait"
                width={700}
                height={850}
                priority
                className="h-[480px] w-full rounded-[1.5rem] object-cover object-center"
              />

              <div className="p-5">
                <p className="text-xl font-bold">MOSCO</p>
                <p className="mt-1 text-sm text-blue-300">
                  Independent Software Developer
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MY DEVELOPER JOURNEY */}
      <section className="border-y border-white/10 bg-[#0b1728]">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <p className="font-mono text-sm uppercase tracking-[.3em] text-blue-400">
            Where it began
          </p>

          <h2 className="mt-4 text-4xl font-bold md:text-5xl">
            My developer journey
          </h2>

          <div className="mt-12 space-y-10">
            <div className="border-l-2 border-blue-500 pl-7">
              <p className="text-sm font-bold text-blue-400">
                2004 · My beginning
              </p>
              <h3 className="mt-2 text-2xl font-bold">
                Growing up in Oyo State
              </h3>
              <p className="mt-3 leading-8 text-slate-400">
                I was born in 2004 in Oyo State, Nigeria. Like
                many children, I had different dreams. Around
                2016, one of my dreams was to become an actor.
                I could not have imagined then that technology
                would eventually become my professional direction.
              </p>
            </div>

            <div className="border-l-2 border-blue-500 pl-7">
              <p className="text-sm font-bold text-blue-400">
                2024 · Discovering technology
              </p>
              <h3 className="mt-2 text-2xl font-bold">
                The moment everything changed
              </h3>
              <p className="mt-3 leading-8 text-slate-400">
                In 2024, my uncle, Brother Feranmi Ajiboye,
                asked whether I could operate a computer. I
                went to learn computer operation. During that
                experience, I came across a technology video
                about programming and software development.
                I became curious, explored website coding and
                discovered a new direction for my future.
              </p>
            </div>

            <div className="border-l-2 border-blue-500 pl-7">
              <p className="text-sm font-bold text-blue-400">
                Learning through practice
              </p>
              <h3 className="mt-2 text-2xl font-bold">
                Building despite the challenges
              </h3>
              <p className="mt-3 leading-8 text-slate-400">
                I started learning programming languages
                gradually and setting practical goals for myself.
                I wanted to build pages, improve my skills and
                eventually create my first five-page website.
              </p>
              <p className="mt-3 leading-8 text-slate-400">
                I also worked on MOSCATBILLS, an early bill
                payment learning project. My first hosting
                experience did not go as planned, and I did not
                have the money for a domain. I kept learning
                rather than allowing that setback to end my journey.
              </p>
            </div>

            <div className="border-l-2 border-blue-500 pl-7">
              <p className="text-sm font-bold text-blue-400">
                2025 · Academic achievement
              </p>
              <h3 className="mt-2 text-2xl font-bold">
                Education and growth
              </h3>
              <p className="mt-3 leading-8 text-slate-400">
                I pursued my academic journey at the University
                of Lagos, graduating in 2025 with a B.Sc. in
                Computer Science and First Class Honours.
                Software development is an important area of
                my learning and professional focus.
              </p>
            </div>

            <div className="border-l-2 border-blue-500 pl-7">
              <p className="text-sm font-bold text-blue-400">
                Today · Independent development
              </p>
              <h3 className="mt-2 text-2xl font-bold">
                Turning ideas into working products
              </h3>
              <p className="mt-3 leading-8 text-slate-400">
                I have continued building websites, applications
                and digital platforms independently. One of my
                biggest personal development commitments has
                been LEMAK Connect, which took approximately
                eight weeks of backend development and nine
                days of frontend development.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PROJECTS & ACHIEVEMENTS */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <p className="font-mono text-sm uppercase tracking-[.3em] text-blue-400">
          Work that tells my story
        </p>

        <h2 className="mt-4 text-4xl font-bold md:text-5xl">
          Projects & achievements
        </h2>

        <p className="mt-5 max-w-3xl leading-8 text-slate-400">
          Every project has taught me something different.
          My portfolio reflects my progression from early
          experiments to larger digital products.
        </p>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <article
              key={project.name}
              className="rounded-3xl border border-white/10 bg-[#101e31] p-7 transition hover:-translate-y-1 hover:border-blue-500/50"
            >
              <span className="font-mono text-sm text-blue-400">
                PROJECT 0{index + 1}
              </span>

              <h3 className="mt-5 text-2xl font-bold">
                {project.name}
              </h3>

              <p className="mt-2 text-sm font-semibold text-blue-300">
                {project.type}
              </p>

              <p className="mt-5 leading-7 text-slate-400">
                {project.description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-16 rounded-3xl border border-blue-500/20 bg-blue-500/5 p-8 md:p-10">
          <h3 className="text-2xl font-bold">
            Technologies and development focus
          </h3>

          <p className="mt-3 leading-7 text-slate-400">
            I continue to develop my skills across frontend,
            backend, databases, integrations and modern web
            application development.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            {skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-2 text-sm text-blue-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 4. MY VISION */}
      <section className="border-y border-white/10 bg-[#0b1728]">
        <div className="mx-auto max-w-5xl px-6 py-24 text-center">
          <p className="font-mono text-sm uppercase tracking-[.3em] text-blue-400">
            What drives me
          </p>

          <h2 className="mt-5 text-4xl font-black leading-tight md:text-6xl">
            My vision goes beyond writing code.
          </h2>

          <p className="mx-auto mt-8 max-w-3xl text-lg leading-9 text-slate-300">
            I want MOSCO Developer to grow into a recognised
            technology brand, creating useful software,
            delivering reliable digital solutions and building
            products that make a meaningful difference.
          </p>

          <p className="mx-auto mt-5 max-w-3xl leading-8 text-slate-400">
            I believe in consistency, courage and continuous
            improvement. I have learned not to let discouraging
            opinions decide my future. I would rather keep
            learning, keep building and let my work speak.
          </p>

          <div className="mt-12 grid gap-5 text-left sm:grid-cols-3">
            {[
              ["Consistency", "Keep improving, even when progress is slow."],
              ["Courage", "Take on challenges and learn through experience."],
              ["Impact", "Build technology that solves real problems."],
            ].map(([title, description]) => (
              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-[#101e31] p-6"
              >
                <h3 className="text-xl font-bold text-blue-300">
                  {title}
                </h3>
                <p className="mt-3 leading-7 text-slate-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. APPOINTMENT BOOKING */}
      <section
        id="meeting"
        className="mx-auto max-w-6xl px-6 py-24"
      >
        <div className="text-center">
          <p className="font-mono text-sm uppercase tracking-[.3em] text-blue-400">
            Let's connect
          </p>

          <h2 className="mt-4 text-4xl font-bold md:text-5xl">
            Let's discuss your next idea.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-400">
            Have a project, business idea or technical question?
            Request a consultation, phone call, WhatsApp conversation
            or video meeting. Select your preferred duration and
            appointment time.
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
          <div className="space-y-5">
            {[
              {
                number: "05",
                title: "Book a Meeting",
                description:
                  "Request a consultation about your project, business or development needs.",
              },
              {
                number: "06",
                title: "Schedule a Video Call",
                description:
                  "Request a remote video discussion. The meeting link will be arranged after confirmation.",
              },
              {
                number: "07",
                title: "Schedule a Chat",
                description:
                  "Arrange a one-on-one discussion about an idea, project or technical challenge.",
              },
            ].map((item) => (
              <div
                key={item.number}
                className="rounded-2xl border border-white/10 bg-[#101e31] p-6"
              >
                <span className="font-mono text-sm text-blue-400">
                  SECTION {item.number}
                </span>
                <h3 className="mt-3 text-xl font-bold">
                  {item.title}
                </h3>
                <p className="mt-3 leading-7 text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}

            <a
              href="https://wa.me/2349030108446"
              target="_blank"
              rel="noreferrer"
              className="block rounded-2xl border border-green-500/30 bg-green-500/10 p-6 transition hover:bg-green-500/15"
            >
              <p className="font-bold text-green-300">
                Prefer WhatsApp?
              </p>
              <p className="mt-2 text-sm text-slate-300">
                Contact me directly for a conversation.
              </p>
            </a>
          </div>

          <form
            onSubmit={submitBooking}
            className="rounded-3xl border border-white/10 bg-[#101e31] p-7 md:p-9"
          >
            <h3 className="text-2xl font-bold">
              Request an appointment
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Appointment rate: $20 USD per 10 minutes.
              Your request is reviewed before payment instructions
              and final confirmation are sent.
            </p>

            {/* MEETING TYPE */}
            <div className="mt-8">
              <label className="mb-3 block text-sm text-slate-300">
                Meeting type *
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                {meetingTypes.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setMeetingType(type.value)}
                    aria-pressed={meetingType === type.value}
                    className={`rounded-xl border p-4 text-left text-sm font-semibold transition ${
                      meetingType === type.value
                        ? "border-blue-500 bg-blue-600/20 text-blue-200"
                        : "border-white/10 bg-[#07111f] text-slate-400 hover:border-blue-500/50"
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* DURATION AND PRICE */}
            <div className="mt-7 rounded-2xl border border-blue-500/20 bg-[#07111f] p-5">
              <label className="mb-3 block text-sm font-semibold text-slate-300">
                Appointment duration *
              </label>

              <select
                value={durationMinutes}
                onChange={(event) =>
                  setDurationMinutes(Number(event.target.value))
                }
                className="w-full rounded-xl border border-white/10 bg-[#101e31] px-4 py-3 text-white outline-none focus:border-blue-500"
              >
                {durations.map((duration) => (
                  <option key={duration} value={duration}>
                    {duration} minutes
                  </option>
                ))}
              </select>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-500">
                    Estimated appointment fee
                  </p>
                  <p className="mt-1 text-3xl font-black text-blue-300">
                    ${appointmentPrice.toFixed(2)}
                    <span className="ml-2 text-sm font-medium text-slate-400">
                      USD
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-3 text-sm text-blue-200">
                  $20 / 10 minutes
                </div>
              </div>

              <p className="mt-4 text-xs leading-6 text-slate-500">
                This is the estimated fee based on your selected
                duration. No payment is collected when you submit
                this appointment request.
              </p>
            </div>

            {/* CLIENT DETAILS */}
            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Full name *
                </label>
                <input
                  name="full_name"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  placeholder="Your name"
                  className="booking-input"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Email address *
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="booking-input"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  WhatsApp number
                </label>
                <input
                  name="whatsapp"
                  maxLength={30}
                  autoComplete="tel"
                  placeholder="+234..."
                  className="booking-input"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Time zone *
                </label>
                <input
                  name="timezone"
                  required
                  maxLength={80}
                  defaultValue="Africa/Lagos"
                  placeholder="e.g. Africa/Lagos"
                  className="booking-input"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Preferred date *
                </label>
                <input
                  name="preferred_date"
                  type="date"
                  min={today}
                  required
                  className="booking-input"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Preferred time *
                </label>
                <input
                  name="preferred_time"
                  type="time"
                  required
                  className="booking-input"
                />
              </div>
            </div>

            {/* SUBJECT */}
            <div className="mt-5">
              <label className="mb-2 block text-sm text-slate-300">
                What would you like to discuss? *
              </label>
              <input
                name="subject"
                required
                maxLength={150}
                placeholder="e.g. Website development, business consultation"
                className="booking-input"
              />
            </div>

            {/* MESSAGE */}
            <div className="mt-5">
              <label className="mb-2 block text-sm text-slate-300">
                Additional details
              </label>
              <textarea
                name="message"
                rows={5}
                maxLength={3000}
                placeholder="Tell me briefly about your project or discussion..."
                className="booking-input resize-y"
              />
            </div>

            {/* SUBMISSION FEEDBACK */}
            {message && (
              <div
                role="status"
                className={`mt-6 rounded-xl border p-4 text-sm leading-6 ${
                  success
                    ? "border-green-500/30 bg-green-500/10 text-green-300"
                    : "border-red-500/30 bg-red-500/10 text-red-300"
                }`}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-7 w-full rounded-xl bg-blue-600 px-6 py-4 font-bold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Submitting appointment..."
                : `Request appointment — $${appointmentPrice.toFixed(2)}`}
            </button>

            <p className="mt-4 text-center text-xs leading-6 text-slate-500">
              Your appointment is not confirmed until it has been
              reviewed and confirmed. Payment instructions will be
              sent separately after review.
            </p>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#050c16] px-6 py-10 text-center">
        <h2 className="text-2xl font-black tracking-wide">
          MOSCO <span className="text-blue-500">DEVELOPER</span>
        </h2>

        <p className="mt-3 text-sm text-slate-500">
          Consistency. Courage. Innovation.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm text-slate-400">
          <a href="/" className="hover:text-blue-400">
            Home
          </a>
          <a href="/services" className="hover:text-blue-400">
            Services
          </a>
          <a href="/portfolio" className="hover:text-blue-400">
            Portfolio
          </a>
          <a href="/contact" className="hover:text-blue-400">
            Contact
          </a>
        </div>

        <p className="mt-8 text-xs text-slate-600">
          © {new Date().getFullYear()} MOSCO Developer. All rights reserved.
        </p>
      </footer>

      <style jsx global>{`
        .booking-input {
          width: 100%;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          background: #07111f;
          padding: 14px 15px;
          color: white;
          outline: none;
          font-size: 14px;
          transition: border-color 0.2s ease;
        }

        .booking-input:focus {
          border-color: #3b82f6;
        }

        .booking-input::placeholder {
          color: #64748b;
        }

        .booking-input:disabled {
          opacity: 0.6;
        }
      `}</style>
    </main>
  );
}
