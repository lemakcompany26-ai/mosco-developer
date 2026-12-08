
"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase-browser";

type Testimonial = {
  id: string;
  client_name: string;
  location: string | null;
  video_url: string;
  published: boolean;
  created_at: string;
};

type Props = {
  limit?: number;
};

export default function VideoTestimonials({ limit }: Props) {
  const [videos, setVideos] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadTestimonials() {
      setLoading(true);
      setError("");

      let query = supabase
        .from("video_testimonials")
        .select(
          "id, client_name, location, video_url, published, created_at"
        )
        .eq("published", true)
        .order("created_at", { ascending: false });

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error: fetchError } = await query;

      if (!active) return;

      if (fetchError) {
        setError(
          "Client videos are temporarily unavailable. Please try again later."
        );
        setVideos([]);
      } else {
        setVideos((data || []) as Testimonial[]);
      }

      setLoading(false);
    }

    loadTestimonials();

    return () => {
      active = false;
    };
  }, [limit]);

  if (loading) {
    return (
      <div className="testimonial-message">
        Loading client video testimonials...
      </div>
    );
  }

  if (error) {
    return (
      <div className="testimonial-message" role="alert">
        {error}
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="testimonial-message">
        <h3>Client testimonials coming soon</h3>
        <p>
          Video testimonials will appear here when they are published.
        </p>
      </div>
    );
  }

  return (
    <div className="testimonial-video-grid">
      {videos.map((video) => (
        <article className="testimonial-video-card" key={video.id}>
          <div className="testimonial-video-frame">
            <video
              src={video.video_url}
              controls
              playsInline
              preload="metadata"
              aria-label={`Video testimonial from ${video.client_name}`}
            >
              Your browser does not support video playback.
            </video>
          </div>

          <div className="testimonial-video-info">
            <h3>{video.client_name}</h3>

            {video.location && (
              <p className="testimonial-location">
                {video.location}
              </p>
            )}

            <span className="testimonial-label">
              CLIENT VIDEO TESTIMONIAL
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}
