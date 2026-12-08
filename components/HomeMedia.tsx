
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { supabase } from "../lib/supabase-browser";

type Testimonial = {
  id: string;
  client_name: string;
  location: string;
  video_url: string;
  published: boolean;
};

export function HeroBackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  const toggleSound = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !muted;
    video.muted = nextMuted;
    setMuted(nextMuted);

    if (video.paused) {
      void video.play().catch(() => {});
    }
  }, [muted]);

  return (
    <div className="hero-media">
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/file_0000000005e882108d4ee70f27d59f55.jpg"
        className="hero-background-video"
      >
        <source
          src="/donatello-9f08efed-734c-4d7a-8fe7-e2d10192b8e7.mp4"
          type="video/mp4"
        />
      </video>

      <button
        type="button"
        onClick={toggleSound}
        aria-label={muted ? "Turn background sound on" : "Mute background video"}
        className="hero-sound-button"
      >
        {muted ? "🔇 Turn sound on" : "🔊 Mute sound"}
      </button>

      <style jsx>{`
        .hero-media {
          position: absolute;
          inset: 0;
          z-index: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .hero-background-video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.35;
        }

        .hero-media::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            90deg,
            rgba(7, 17, 31, 0.95),
            rgba(7, 17, 31, 0.55)
          );
        }

        .hero-sound-button {
          position: absolute;
          z-index: 3;
          right: 20px;
          bottom: 20px;
          pointer-events: auto;
          border: 1px solid rgba(255,255,255,.25);
          border-radius: 12px;
          padding: 10px 15px;
          background: rgba(7,17,31,.85);
          color: white;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}

function TestimonialCard({ item }: { item: Testimonial }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.55 }
    );

    observer.observe(video);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = volume;
    video.muted = muted;

    if (visible) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [visible, muted, volume]);

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;

    const nextMuted = !muted;
    video.muted = nextMuted;
    setMuted(nextMuted);

    if (video.paused) {
      void video.play().catch(() => {});
    }
  }

  return (
    <article className="testimonial-card">
      <div className="testimonial-video-wrap">
        <video
          ref={videoRef}
          src={item.video_url}
          muted={muted}
          loop
          playsInline
          controls
          preload="metadata"
          className="testimonial-video"
        />

        <button
          type="button"
          onClick={toggleMute}
          className="testimonial-mute"
        >
          {muted ? "🔇 Sound off" : "🔊 Sound on"}
        </button>
      </div>

      <div className="testimonial-info">
        <h3>{item.client_name}</h3>
        <p>{item.location}</p>

        <label>
          Volume
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(event) =>
              setVolume(Number(event.target.value))
            }
          />
        </label>
      </div>
    </article>
  );
}

export default function VideoTestimonials() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadTestimonials() {
      const { data, error: queryError } = await supabase
        .from("video_testimonials")
        .select("id,client_name,location,video_url,published")
        .eq("published", true)
        .order("created_at", { ascending: false });

      if (!active) return;

      if (queryError) {
        setError(queryError.message);
      } else {
        setItems((data || []) as Testimonial[]);
      }

      setLoading(false);
    }

    loadTestimonials();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="video-testimonials">
      <div className="testimonial-heading">
        <p>REAL EXPERIENCES / REAL RESULTS</p>
        <h2>What Our Clients Say</h2>
        <span>
          Hear directly from people who have worked with MOSCO Developer.
        </span>
      </div>

      {loading && (
        <p className="testimonial-message">Loading client stories...</p>
      )}

      {error && (
        <p className="testimonial-message">
          Client testimonials are temporarily unavailable.
        </p>
      )}

      {!loading && !error && items.length === 0 && (
        <p className="testimonial-message">
          Client video testimonials will appear here soon.
        </p>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="testimonial-grid">
          {items.map((item) => (
            <TestimonialCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <style jsx>{`
        .video-testimonials {
          padding: 80px 5%;
          background: #07111f;
          color: white;
        }

        .testimonial-heading {
          max-width: 750px;
          margin: 0 auto 40px;
          text-align: center;
        }

        .testimonial-heading p {
          color: #60a5fa;
          font: 12px monospace;
          letter-spacing: 3px;
        }

        .testimonial-heading h2 {
          margin: 12px 0;
          font-size: clamp(28px, 4vw, 44px);
          font-weight: 800;
        }

        .testimonial-heading span,
        .testimonial-message {
          color: #94a3b8;
        }

        .testimonial-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 22px;
        }

        .testimonial-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 18px;
          background: #101e31;
        }

        .testimonial-video-wrap {
          position: relative;
          background: #000;
        }

        .testimonial-video {
          display: block;
          width: 100%;
          aspect-ratio: 9 / 16;
          object-fit: cover;
        }

        .testimonial-mute {
          position: absolute;
          top: 12px;
          right: 12px;
          padding: 8px 10px;
          border-radius: 9px;
          background: rgba(0,0,0,.75);
          color: white;
          font-size: 12px;
        }

        .testimonial-info {
          padding: 17px;
        }

        .testimonial-info h3 {
          font-weight: 700;
        }

        .testimonial-info p {
          margin-top: 5px;
          color: #94a3b8;
          font-size: 13px;
        }

        .testimonial-info label {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 15px;
          color: #cbd5e1;
          font-size: 12px;
        }

        .testimonial-info input {
          width: 100%;
          accent-color: #3b82f6;
        }

        .testimonial-message {
          text-align: center;
          padding: 25px;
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

          .testimonial-video {
            max-height: 560px;
          }
        }
      `}</style>
    </section>
  );
}
