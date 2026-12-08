
"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey)
    : null;

type Testimonial = {
  id: string;
  client_name: string;
  location: string;
  video_url: string;
  is_published: boolean;
};

export function HeroBackgroundVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [soundOn, setSoundOn] = useState(false);

  async function toggleSound() {
    const video = videoRef.current;
    if (!video) return;

    if (soundOn) {
      video.muted = true;
      setSoundOn(false);
      return;
    }

    video.muted = false;
    video.volume = 0.8;

    try {
      await video.play();
      setSoundOn(true);
    } catch {
      video.muted = true;
      setSoundOn(false);
    }
  }

  return (
    <div className="hero-video-shell">
      <video
        ref={videoRef}
        className="hero-background-video"
        autoPlay
        muted
        loop
        playsInline
        poster="/file_0000000005e882108d4ee70f27d59f55.jpg"
      >
        <source
          src="/donatello-9f08efed-734c-4d7a-8fe7-e2d10192b8e7.mp4"
          type="video/mp4"
        />
      </video>

      <button
        type="button"
        className="media-sound-button hero-sound-button"
        onClick={toggleSound}
        aria-label={soundOn ? "Mute background video" : "Enable background video sound"}
      >
        {soundOn ? "🔊 Sound on" : "🔇 Turn sound on"}
      </button>

      <style jsx>{`
        .hero-video-shell {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .hero-video-shell :global(.hero-background-video) {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .media-sound-button {
          border: 1px solid rgba(255,255,255,.35);
          border-radius: 30px;
          padding: 10px 16px;
          color: white;
          background: rgba(5,15,30,.78);
          cursor: pointer;
          font-weight: 600;
          backdrop-filter: blur(10px);
        }

        .hero-sound-button {
          position: absolute;
          right: 20px;
          bottom: 20px;
          pointer-events: auto;
          z-index: 5;
        }
      `}</style>
    </div>
  );
}

function TestimonialCard({
  testimonial,
  soundEnabled
}: {
  testimonial: Testimonial;
  soundEnabled: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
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

    video.muted = !soundEnabled;
    video.volume = 0.9;

    if (visible) {
      video.play().catch(() => {
        // Browser may require another visitor interaction.
      });
    } else {
      video.pause();
    }
  }, [visible, soundEnabled]);

  return (
    <article className="testimonial-card">
      <video
        ref={videoRef}
        src={testimonial.video_url}
        controls
        playsInline
        preload="metadata"
        muted={!soundEnabled}
        loop
      />

      <div className="testimonial-details">
        <h3>{testimonial.client_name}</h3>
        <p>{testimonial.location}</p>
        <span>Verified client testimonial</span>
      </div>

      <style jsx>{`
        .testimonial-card {
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 18px;
          background: #101e31;
          min-width: 0;
        }

        video {
          display: block;
          width: 100%;
          aspect-ratio: 16 / 10;
          object-fit: cover;
          background: #000;
        }

        .testimonial-details {
          padding: 18px;
        }

        h3 {
          margin: 0 0 5px;
          color: white;
          font-size: 18px;
        }

        p {
          margin: 0 0 10px;
          color: #aab8ca;
        }

        span {
          color: #55b7ff;
          font-size: 12px;
        }
      `}</style>
    </article>
  );
}

export default function VideoTestimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTestimonials() {
      if (!supabase) {
        setError("Supabase environment variables are not configured.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("video_testimonials")
        .select("id, client_name, location, video_url, is_published")
        .eq("is_published", true);

      if (error) {
        setError("Unable to load client testimonials right now.");
      } else {
        setTestimonials((data || []) as Testimonial[]);
      }

      setLoading(false);
    }

    loadTestimonials();
  }, []);

  return (
    <div className="video-testimonials">
      <div className="testimonial-intro">
        <p className="eyebrow">REAL CLIENT EXPERIENCES</p>
        <h2>
          Hear it from the people
          <br />
          <span className="blue">I've worked with.</span>
        </h2>

        <p className="testimonial-description">
          Genuine stories and feedback from clients.
        </p>

        <button
          type="button"
          className="testimonial-sound-button"
          onClick={() => setSoundEnabled((value) => !value)}
        >
          {soundEnabled
            ? "🔊 Testimonial sound enabled"
            : "🔇 Enable testimonial sound"}
        </button>
      </div>

      {loading && <p>Loading client testimonials...</p>}

      {!loading && error && <p>{error}</p>}

      {!loading && !error && testimonials.length === 0 && (
        <p className="empty-testimonials">
          New client video testimonials will appear here when published.
        </p>
      )}

      <div className="testimonial-grid">
        {testimonials.map((testimonial) => (
          <TestimonialCard
            key={testimonial.id}
            testimonial={testimonial}
            soundEnabled={soundEnabled}
          />
        ))}
      </div>

      <style jsx>{`
        .video-testimonials {
          width: 100%;
          margin-top: 35px;
        }

        .testimonial-intro {
          margin-bottom: 30px;
        }

        .testimonial-description,
        .empty-testimonials {
          color: #aab8ca;
        }

        .testimonial-sound-button {
          margin-top: 12px;
          padding: 12px 18px;
          border: 1px solid #268cff;
          border-radius: 30px;
          background: #102b4b;
          color: white;
          cursor: pointer;
          font-weight: 600;
        }

        .testimonial-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
        }

        @media (max-width: 700px) {
          .testimonial-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
