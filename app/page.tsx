import NewsPreview from "../components/NewsPreview";
import type { Metadata } from "next";
import Link from "next/link";
import VideoTestimonials from "../components/VideoTestimonials";

export const metadata: Metadata = {
  title: "MOSCO Developer | Full-Stack Web Developer",
  description:
    "Professional websites, full-stack applications, e-commerce platforms and digital solutions by MOSCO Developer."
};

const projects = [
  {
    name: "Spin & Win Cash",
    type: "Full-stack web application",
    description:
      "A rewards platform project featuring a spinning game, payment workflows, user submissions and administration tools.",
    tech: ["React", "Node.js", "PostgreSQL"],
    status: "In development",
    symbol: "◉"
  },
  {
    name: "LEMAK Connect",
    type: "Fintech & digital services",
    description:
      "A digital services platform designed around wallet transactions, payments, APIs and service integrations.",
    tech: ["React", "Node.js", "PostgreSQL"],
    status: "In development",
    symbol: "✳"
  },
  {
    name: "Asolad Fabrics",
    type: "E-commerce platform",
    description:
      "A single-seller shopping experience with product discovery, shopping cart and Korapay checkout integration.",
    tech: ["Next.js", "Node.js", "Korapay"],
    status: "Project kickoff",
    symbol: "▦"
  }
];

const services = [
  {
    number: "01",
    name: "Website Development",
    description:
      "Modern, responsive business websites that help brands establish a professional online presence."
  },
  {
    number: "02",
    name: "Full-stack Applications",
    description:
      "Custom web applications with frontend interfaces, backend systems and reliable databases."
  },
  {
    number: "03",
    name: "E-commerce Development",
    description:
      "Online stores with product catalogues, shopping carts and payment integrations."
  }
];

const skills = [
  "React",
  "Next.js",
  "JavaScript",
  "TypeScript",
  "Node.js",
  "Express",
  "Supabase",
  "PostgreSQL",
  "REST APIs",
  "GitHub",
  "Vercel",
  "Payment Integrations"
];

export default function Home() {
  return (
    <main>
      {/* HERO */}
      <section className="hero">
  {/* MOSCO DEVELOPER BACKGROUND ADVERTISEMENT */}
  <video
    className="hero-background-video"
    autoPlay
    muted
    loop
    playsInline
    preload="metadata"
    aria-hidden="true"
  >
    <source
      src="/donatello-9f08efed-734c-4d7a-8fe7-e2d10192b8e7.mp4"
      type="video/mp4"
    />
  </video>
<a
  href="https://bucket.appilix.com/app-apk-c138a040a07a4a67b36b4c3d8979d3b0-1797448533.apk"
  target="_blank"
  rel="noopener noreferrer"
  className="button secondary"
>
  Download Android App ↓
</a>
        
  <div className="hero-overlay" />

        <div className="hero-content">
          <div className="availability">
            <span className="pulse" />
            AVAILABLE FOR NEW PROJECTS
          </div>

          <p className="eyebrow">HELLO, I'M MOSCO</p>

          <h1>
            I build digital
            <br />
            experiences that
            <br />
            <span className="gradient-text">
              move businesses.
            </span>
          </h1>

          <p className="hero-description">
            I'm a full-stack developer creating modern websites,
            powerful web applications and digital solutions that
            help businesses grow.
          </p>

          <div className="hero-actions">
            <Link href="/portfolio" className="button primary">
              Explore My Work ↗
            </Link>

            <Link href="/contact" className="button secondary">
              Let's Talk
            </Link>
          </div>

          <div className="hero-note">
            <span>✦</span> From idea to deployment, I build with purpose.
          </div>
        </div>

        {/* CODE VISUAL */}
        <div className="hero-visual">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />

          <div className="code-card">
            <div className="code-top">
              <div className="dots">
                <i />
                <i />
                <i />
              </div>
              <span>developer.js</span>
            </div>

            <pre>
              <span className="purple">const</span> developer = {"{"}
              {"\n"}  name: <span className="green">"MOSCO"</span>,
              {"\n"}  role: <span className="green">"Full-stack Developer"</span>,
              {"\n"}  passion: <span className="green">"Building solutions"</span>,
              {"\n"}  focus: [
              <span className="green">"Web"</span>,{" "}
              <span className="green">"APIs"</span>,{" "}
              <span className="green">"Fintech"</span>],
              {"\n"}  status: <span className="green">"Building the future"</span>
              {"\n"}{"}"};
            </pre>

            <div className="code-footer">
              <span>● JavaScript</span>
              <span>UTF-8</span>
            </div>
          </div>

          <div className="floating-tag tag-one">
            ⚡ Full-stack Development
          </div>

          <div className="floating-tag tag-two">
            {"</>"} Clean Code
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats">
        <div>
          <strong>12+</strong>
          <span>Technology skills</span>
        </div>

        <div>
          <strong>100+</strong>
          <span>Featured project builds</span>
        </div>

        <div>
          <strong>6</strong>
          <span>Development services</span>
        </div>

        <div>
          <strong>100%</strong>
          <span>Commitment to quality</span>
        </div>
      </section>

      {/* ABOUT PREVIEW */}
      <section className="section about" id="about">
        <div className="section-label">01 / ABOUT ME</div>

        <div className="about-grid">
          <div className="bio-photo-wrapper">
            <img
              src="/file_000000004c7481f4b0cf928aacca08cb.png"
              alt="Moses, founder of MOSCO Developer"
              className="bio-photo"
            />

            <div className="bio-photo-caption">
              <span className="pulse" />
              MOSCO DEVELOPER
            </div>
          </div>

          <div className="bio-content">
            <p className="eyebrow">THE DEVELOPER BEHIND THE BRAND</p>

            <h2>
              I'm Moses.<br />
              <span className="blue">I build solutions.</span>
            </h2>

            <p className="large-copy">
              I'm the developer behind MOSCO Developer, passionate
              about transforming ideas into powerful digital products.
            </p>

            <p className="muted">
              I build modern websites, full-stack applications,
              e-commerce platforms, APIs and digital solutions.
              My goal is to help businesses turn their ideas into
              reliable and practical technology.
            </p>

            <a href="#contact" className="button primary">
              Work With Me ↗
            </a>
          </div>
        </div>
      </section>

      {/* SERVICES PREVIEW */}
      <section className="section services">
        <div className="section-label">
          02 / WHAT I DO
        </div>

        <div className="section-heading">
          <h2>
            Services built around
            <br />
            <span className="blue">your next big idea.</span>
          </h2>

          <p>
            Practical development services from planning to launch.
          </p>
        </div>

        <div className="service-grid">
          {services.map((service) => (
            <article className="service-card" key={service.number}>
              <span className="service-number">
                {service.number}
              </span>

              <h3>{service.name}</h3>

              <p>{service.description}</p>

              <span className="service-arrow">↗</span>
            </article>
          ))}
        </div>

        <Link href="/services" className="text-link">
          Explore all services ↗
        </Link>
      </section>

      {/* PORTFOLIO PREVIEW */}
      <section className="section work">
        <div className="section-label">
          03 / SELECTED WORK
        </div>

        <div className="section-heading">
          <h2>
            Ideas turned into
            <br />
            <span className="blue">digital products.</span>
          </h2>

          <p>
            A growing collection of projects and product builds.
          </p>
        </div>

        <div className="project-grid">
          {projects.map((project, index) => (
            <article className="project-card" key={project.name}>
              <div className={`project-art art-${index + 1}`}>
                <span className="project-index">
                  0{index + 1}
                </span>

                <span className="project-symbol">
                  {project.symbol}
                </span>

                <span className="project-art-name">
                  {project.name}
                </span>
              </div>

              <div className="project-info">
                <div className="project-type">
                  {project.type}
                </div>

                <h3>{project.name}</h3>

                <p>{project.description}</p>

                <div className="tech-list">
                  {project.tech.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>

                <span className="project-status">
                  {project.status}
                </span>
              </div>
            </article>
          ))}
        </div>

        <Link href="/portfolio" className="text-link">
          View complete portfolio ↗
        </Link>
      </section>

      {/* SKILLS */}
      <section className="section skills">
        <div className="section-label">
          04 / TECHNOLOGY STACK
        </div>

        <div className="section-heading">
          <h2>
            Tools I use to
            <br />
            <span className="blue">build great things.</span>
          </h2>
        </div>

        <div className="skills-list">
          {skills.map((skill) => (
            <span key={skill}>{skill}</span>
          ))}
        </div>
      </section>

      {/* LIVE VIDEO TESTIMONIALS */}
      <section className="section reviews" id="testimonials">
        <div className="section-label">
          05 / CLIENT TESTIMONIALS
        </div>

        <div className="section-heading">
          <h2>
            Hear from the people
            <br />
            <span className="blue">I've worked with.</span>
          </h2>

          <p>
            Real client experiences and feedback shared through video.
          </p>
        </div>

        <VideoTestimonials limit={3} />

        <div className="hero-actions" style={{ marginTop: "32px" }}>
          <Link href="/testimonials" className="button primary">
            Watch All Video Testimonials ↗
          </Link>

          <Link href="/reviews" className="button secondary">
            Read Client Reviews
          </Link>
        </div>
      </section>
      
      {/* LATEST NEWS & UPDATES */}
      <NewsPreview />

      {/* CONTACT */}
      <section className="contact-section" id="contact">
        <div className="section-label">
          06 / LET'S WORK TOGETHER
        </div>

        <h2>
          Have an idea?
          <br />
          <span className="gradient-text">Let's build it.</span>
        </h2>

        <p>
          Tell me about your project. Let's turn your vision
          into something real.
        </p>

        <a
          href="https://wa.me/2349030108446?text=Hello%20MOSCO%20Developer%2C%20I%20would%20like%20to%20discuss%20a%20project."
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-xl border border-blue-500 px-6 py-4 font-semibold text-blue-400 transition hover:bg-blue-600 hover:text-white"
        >
          Discuss a Project on WhatsApp ↗
        </a>

        <Link href="/contact" className="button primary">
          Start a Project ↗
        </Link>

        <div className="contact-email">
          developer.mosco.dev@gmail.com
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <Link href="/" className="brand">
          <span className="brand-mark">M</span>
          <span>
            MOSCO<span className="blue">DEV.</span>
          </span>
        </Link>

        <span>
          © {new Date().getFullYear()} MOSCO Developer.
          Built with purpose.
        </span>

        <Link href="/contact">
          Contact ↗
        </Link>
      </footer>
    </main>
  );
}
