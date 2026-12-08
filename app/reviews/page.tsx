
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "../../lib/supabase-browser";

type Review = {
  id: string;
  client_name: string;
  location: string;
  rating: number;
  photo_url: string | null;
  created_at: string;
};

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [rating, setRating] = useState(0);
  const [photo, setPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadReviews() {
    setFetching(true);

    const { data, error } = await supabase
      .from("client_reviews")
      .select("id,client_name,location,rating,photo_url,created_at")
      .eq("approved", true)
      .order("created_at", { ascending: false });

    if (error) {
      setError("We couldn't load reviews right now.");
    } else {
      setReviews((data || []) as Review[]);
    }

    setFetching(false);
  }

  useEffect(() => {
    loadReviews();
  }, []);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (rating < 1 || rating > 5) {
      setError("Please select a star rating.");
      return;
    }

    if (!photo) {
      setError("Please upload your photo.");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
      setError("Upload a JPG, PNG or WebP image.");
      return;
    }

    if (photo.size > 5 * 1024 * 1024) {
      setError("Your photo must be 5 MB or smaller.");
      return;
    }

    setLoading(true);

    const extension = photo.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `reviews/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${extension}`;

    try {
      const { error: uploadError } = await supabase.storage
        .from("client-photos")
        .upload(filePath, photo, {
          contentType: photo.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: imageData } = supabase.storage
        .from("client-photos")
        .getPublicUrl(filePath);

      const { error: insertError } = await supabase
        .from("client_reviews")
        .insert({
          client_name: name.trim(),
          location: location.trim(),
          rating,
          photo_url: imageData.publicUrl,
          approved: false,
        });

      if (insertError) {
        await supabase.storage
          .from("client-photos")
          .remove([filePath]);

        throw insertError;
      }

      setName("");
      setLocation("");
      setRating(0);
      setPhoto(null);

      const fileInput = document.getElementById(
        "review-photo"
      ) as HTMLInputElement | null;

      if (fileInput) fileInput.value = "";

      setMessage(
        "Thank you! Your review has been submitted and is awaiting publication."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-5 py-20 text-white">
      <section className="mx-auto max-w-6xl">

        <div className="text-center">
          <p className="font-mono text-sm uppercase tracking-[.3em] text-blue-400">
            MOSCO DEVELOPER / CLIENT EXPERIENCES
          </p>

          <h1 className="mt-5 text-4xl font-bold md:text-6xl">
            Client <span className="text-blue-500">Reviews.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-400">
            Every genuine client experience matters. Share your experience
            working with MOSCO Developer and help others discover our work.
          </p>
        </div>

        <div className="mt-16 grid items-start gap-12 md:grid-cols-2">

          <section className="rounded-3xl border border-white/10 bg-[#101e31] p-7 md:p-9">
            <h2 className="text-2xl font-bold">
              Share your experience
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-400">
              Enter your details, upload your photo and rate your experience.
              Your review will be checked before publication.
            </p>

            <form onSubmit={submitReview} className="mt-8 space-y-6">

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Your full name
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-4 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Your location
                </label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="City, Country"
                  className="w-full rounded-xl border border-white/10 bg-[#07111f] px-4 py-4 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-3 block text-sm text-slate-300">
                  Upload your photo
                </label>

                <input
                  id="review-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  required
                  onChange={(e) =>
                    setPhoto(e.target.files?.[0] || null)
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#07111f] p-4 text-sm text-slate-400"
                />

                <p className="mt-2 text-xs text-slate-500">
                  JPG, PNG or WebP. Maximum 5 MB.
                </p>

                {photo && (
                  <p className="mt-2 text-sm text-blue-400">
                    Selected: {photo.name}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-3 block text-sm text-slate-300">
                  Rate your experience
                </label>

                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className={`text-4xl transition ${
                        star <= rating
                          ? "text-yellow-400"
                          : "text-slate-600"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <p className="mt-2 text-sm text-slate-400">
                  {rating === 0
                    ? "Select your rating"
                    : `${rating} out of 5 stars`}
                </p>
              </div>

              {error && (
                <p className="rounded-xl bg-red-500/10 p-4 text-sm text-red-300">
                  {error}
                </p>
              )}

              {message && (
                <p className="rounded-xl bg-green-500/10 p-4 text-sm text-green-300">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 px-6 py-4 font-bold text-white transition hover:bg-blue-500 disabled:opacity-50"
              >
                {loading ? "Submitting review..." : "Submit my review →"}
              </button>

              <p className="text-center text-xs leading-6 text-slate-500">
                Your photo and review will only be displayed publicly after
                administrator approval.
              </p>
            </form>
          </section>

          <section>
            <h2 className="text-2xl font-bold">
              What clients say
            </h2>

            <p className="mt-3 text-slate-400">
              Genuine reviews published by our administrator.
            </p>

            {fetching && (
              <p className="mt-8 text-slate-400">Loading reviews...</p>
            )}

            {!fetching && reviews.length === 0 && (
              <div className="mt-8 rounded-2xl border border-white/10 bg-[#101e31] p-8">
                <div className="text-4xl text-yellow-400">★★★★★</div>
                <h3 className="mt-4 text-xl font-semibold">
                  Your experience matters.
                </h3>
                <p className="mt-3 leading-7 text-slate-400">
                  Published client reviews will appear here.
                </p>
              </div>
            )}

            <div className="mt-8 space-y-5">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-2xl border border-white/10 bg-[#101e31] p-6"
                >
                  <div className="flex items-center gap-4">
                    {review.photo_url ? (
                      <img
                        src={review.photo_url}
                        alt={review.client_name}
                        className="h-16 w-16 rounded-full border border-white/10 object-cover"
                      />
                    ) : (
                      <div className="grid h-16 w-16 place-items-center rounded-full bg-blue-600 text-2xl font-bold">
                        {review.client_name.charAt(0)}
                      </div>
                    )}

                    <div>
                      <h3 className="font-bold">
                        {review.client_name}
                      </h3>
                      <p className="text-sm text-slate-400">
                        {review.location}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 text-xl tracking-wider text-yellow-400">
                    {"★".repeat(review.rating)}
                    <span className="text-slate-600">
                      {"☆".repeat(5 - review.rating)}
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-slate-500">
                    Verified published client rating
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
