
import type { Metadata } from "next";
import Link from "next/link";
import VideoTestimonials from "../../components/VideoTestimonials";

export const metadata: Metadata = {
  title: "Client Video Testimonials | MOSCO Developer",
  description:
    "Watch client video testimonials and hear about experiences working with MOSCO Developer."
};

export default function TestimonialsPage() {
  return (
    <main className="testimonials-page">
      <header className="testimonials-header">
        <Link href="/" className="brand">
          <span className="brand-mark">M</span>
          <span>
            MOSCO<span className="blue">DEV.</span>
          </span>
        </Link>

        <Link href="/" className="text-link">
          ← Back to Home
        </Link>
      </header>

      <section className="testimonials-hero">
        <div className="section-label">
          MOSCO DEVELOPER / CLIENT EXPERIENCES
        </div>

        <h1>
          Real people.
          <br />
          <span className="blue">Real experiences.</span>
        </h1>

        <p>
          Hear directly from clients about their projects,
          experiences and work with MOSCO Developer.
        </p>

        <a href="#client-videos" className="button primary">
          Watch Testimonials ↓
        </a>
      </section>

      <section
        className="section testimonials-gallery"
        id="client-videos"
      >
        <div className="section-label">
          PUBLISHED CLIENT VIDEOS
        </div>

        <div className="section-heading">
          <h2>
            What clients
            <br />
            <span className="blue">have to say.</span>
          </h2>

          <p>
            These videos are published from the MOSCO Developer
            administration dashboard.
          </p>
        </div>

        <VideoTestimonials />
      </section>

      <section className="testimonials-contact">
        <h2>
          Ready to start
          <br />
          <span className="blue">your own project?</span>
        </h2>

        <p>
          Let's discuss your idea and build something meaningful.
        </p>

        <Link href="/contact" className="button primary">
          Start a Project ↗
        </Link>
      </section>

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
