
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase-browser";

type Testimonial = {
  id: string;
  client_name: string;
  location: string | null;
  video_url: string;
  published: boolean;
  description?: string | null;
  thumbnail_url?: string | null;
};

function TestimonialCard({ item }: { item: Testimonial }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLElement>(null);

  const [visible, setVisible] = useState(false);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const card = cardRef.current;

    if (!video || !card) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );

    observer.observe(card);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = volume;
    video.muted = muted;

    if (visible) {
      video.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      video.pause();
      setPlaying(false);
    }
  }, [visible, muted, volume]);

  function toggleSound() {
    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !muted;

    video.muted = nextMuted;
    setMuted(nextMuted);

    if (video.paused && visible) {
      video.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  }

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  return (
    <article ref={cardRef} className="testimonial-card">
      <div className="video-container">
        <video
          ref={videoRef}
          src={item.video_url}
          poster={item.thumbnail_url || undefined}
          muted={muted}
          loop
          playsInline
          preload="metadata"
          className="testimonial-video"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />

        <button
          type="button"
          className="play-control"
          onClick={togglePlayback}
          aria-label={playing ? "Pause video" : "Play video"}
        >
          {playing ? "Ⅱ" : "▶"}
        </button>

        <button
          type="button"
          className="sound-control"
          onClick={toggleSound}
          aria-label={muted ? "Turn sound on" : "Mute video"}
        >
          {muted ? "🔇 Sound off" : "🔊 Sound on"}
        </button>
      </div>

      <div className="testimonial-info">
        <h3>{item.client_name}</h3>

        {item.location && (
          <p className="location">📍 {item.location}</p>
        )}

        {item.description && (
          <p className="description">{item.description}</p>
        )}

        <div className="volume-control">
          <label htmlFor={`volume-${item.id}`}>
            Volume
          </label>

          <input
            id={`volume-${item.id}`}
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(event) =>
              setVolume(Number(event.target.value))
            }
          />
        </div>
      </div>
    </article>
  );
}

export default function TestimonialsPage() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadTestimonials() {
      try {
        const { data, error: queryError } = await supabase
          .from("video_testimonials")
          .select(
            "id,client_name,location,video_url,published,description,thumbnail_url"
          )
          .eq("published", true)
          .order("created_at", { ascending: false });

        if (!active) return;

        if (queryError) {
          console.error("Testimonials error:", queryError);
          setError("We couldn't load client videos right now.");
        } else {
          setItems((data || []) as Testimonial[]);
        }
      } catch (err) {
        console.error(err);

        if (active) {
          setError("Something went wrong while loading testimonials.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTestimonials();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="testimonials-page">
      <header className="page-header">
        <Link href="/" className="back-link">
          ← Back to Home
        </Link>

        <p className="eyebrow">
          REAL EXPERIENCES / REAL RESULTS
        </p>

        <h1>What Our Clients Say</h1>

        <p className="intro">
          Discover the experiences of people who have worked
          with MOSCO Developer. Hear their stories, see their
          results, and understand the value of our work.
        </p>

        <div className="header-line" />
      </header>

      <section className="testimonials-section">
        {loading && (
          <div className="message">
            <div className="loader" />
            <p>Loading client testimonials...</p>
          </div>
        )}

        {!loading && error && (
          <div className="message">
            <p>{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="retry-button"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="message empty-state">
            <span>🎥</span>
            <h2>Client stories coming soon</h2>
            <p>
              Our published client video testimonials will
              appear here.
            </p>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <>
            <div className="results-heading">
              <h2>Client Video Stories</h2>
              <span>{items.length} published videos</span>
            </div>

            <div className="testimonial-grid">
              {items.map((item) => (
                <TestimonialCard
                  key={item.id}
                  item={item}
                />
              ))}
            </div>
          </>
        )}
      </section>

      <section className="contact-section">
        <h2>Ready to start your project?</h2>

        <p>
          Let's turn your idea into a professional digital
          solution.
        </p>

        <Link href="/#contact" className="contact-button">
          Work With MOSCO Developer →
        </Link>
      </section>

      <footer className="page-footer">
        <p>© {new Date().getFullYear()} MOSCO Developer.</p>
        <p>Building digital solutions that make a difference.</p>
      </footer>

      <style jsx>{`
        .testimonials-page {
          min-height: 100vh;
          background: #07111f;
          color: #fff;
          padding: 0 5%;
        }

        .page-header {
          max-width: 900px;
          margin: auto;
          padding: 45px 0 65px;
          text-align: center;
        }

        .back-link {
          display: inline-block;
          margin-bottom: 55px;
          color: #93c5fd;
          text-decoration: none;
          font-size: 14px;
        }

        .eyebrow {
          color: #60a5fa;
          font-size: 12px;
          letter-spacing: 4px;
          font-family: monospace;
        }

        .page-header h1 {
          margin: 18px 0;
          font-size: clamp(34px, 6vw, 64px);
          font-weight: 900;
          line-height: 1.1;
        }

        .intro {
          max-width: 650px;
          margin: auto;
          color: #a5b4c8;
          line-height: 1.8;
          font-size: 16px;
        }

        .header-line {
          width: 85px;
          height: 4px;
          background: #3b82f6;
          border-radius: 20px;
          margin: 30px auto 0;
        }

        .testimonials-section {
          max-width: 1500px;
          margin: auto;
          padding: 15px 0 90px;
        }

        .results-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 25px;
        }

        .results-heading h2 {
          font-size: 24px;
          font-weight: 800;
        }

        .results-heading span {
          color: #93c5fd;
          font-size: 13px;
        }

        .testimonial-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 24px;
        }

        .testimonial-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 20px;
          background: #101e31;
          transition: transform .25s ease, border-color .25s ease;
        }

        .testimonial-card:hover {
          transform: translateY(-5px);
          border-color: rgba(96,165,250,.55);
        }

        .video-container {
          position: relative;
          background: #000;
          overflow: hidden;
        }

        .testimonial-video {
          display: block;
          width: 100%;
          aspect-ratio: 9 / 16;
          object-fit: cover;
          background: #000;
        }

        .play-control {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          width: 55px;
          height: 55px;
          border: 1px solid rgba(255,255,255,.5);
          border-radius: 50%;
          background: rgba(0,0,0,.65);
          color: #fff;
          font-size: 23px;
          cursor: pointer;
        }

        .sound-control {
          position: absolute;
          top: 13px;
          right: 13px;
          border: 1px solid rgba(255,255,255,.2);
          border-radius: 10px;
          padding: 9px 12px;
          background: rgba(0,0,0,.75);
          color: white;
          font-size: 12px;
          cursor: pointer;
        }

        .testimonial-info {
          padding: 20px;
        }

        .testimonial-info h3 {
          font-size: 18px;
          font-weight: 800;
        }

        .location {
          margin-top: 7px;
          color: #93c5fd;
          font-size: 13px;
        }

        .description {
          margin-top: 12px;
          color: #b8c5d6;
          font-size: 13px;
          line-height: 1.7;
        }

        .volume-control {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 18px;
          color: #cbd5e1;
          font-size: 12px;
        }

        .volume-control input {
          flex: 1;
          min-width: 0;
          accent-color: #3b82f6;
          cursor: pointer;
        }

        .message {
          min-height: 200px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 15px;
          color: #94a3b8;
          text-align: center;
        }

        .empty-state span {
          font-size: 42px;
        }

        .empty-state h2 {
          color: #fff;
          font-size: 23px;
          font-weight: 800;
        }

        .loader {
          width: 35px;
          height: 35px;
          border: 3px solid #26364b;
          border-top-color: #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .retry-button {
          padding: 10px 20px;
          border-radius: 9px;
          background: #2563eb;
          color: white;
          cursor: pointer;
        }

        .contact-section {
          padding: 65px 20px;
          margin: 0 auto 50px;
          max-width: 1000px;
          border: 1px solid rgba(96,165,250,.2);
          border-radius: 25px;
          background: linear-gradient(
            135deg,
            #10233e,
            #0b1729
          );
          text-align: center;
        }

        .contact-section h2 {
          font-size: clamp(25px, 4vw, 38px);
          font-weight: 900;
        }

        .contact-section p {
          margin: 15px 0 25px;
          color: #a5b4c8;
        }

        .contact-button {
          display: inline-block;
          padding: 14px 24px;
          border-radius: 12px;
          background: #2563eb;
          color: white;
          text-decoration: none;
          font-weight: 700;
        }

        .page-footer {
          padding: 30px 0;
          border-top: 1px solid rgba(255,255,255,.1);
          text-align: center;
          color: #8493a8;
          font-size: 12px;
          line-height: 2;
        }

        @media (max-width: 1100px) {
          .testimonial-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 620px) {
          .testimonial-grid {
            grid-template-columns: 1fr;
          }

          .page-header {
            padding-top: 30px;
          }

          .back-link {
            margin-bottom: 40px;
          }

          .testimonial-video {
            max-height: 650px;
          }

          .results-heading {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>
    </main>
  );
}
