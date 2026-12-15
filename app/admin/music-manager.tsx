
"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase-browser";

type Track = {
  id: string;
  title: string;
  artist: string | null;
  storage_path: string;
  public_url: string;
  sort_order: number;
  active: boolean;
};

const BUCKET = "site-music";
const MAX_TRACKS = 3;
const MAX_SIZE = 20 * 1024 * 1024;

const ACCEPTED = [
  "audio/mpeg",
  "audio/mp4",
  "audio/aac",
  "audio/wav",
  "audio/ogg",
  "audio/x-m4a"
];

export default function MusicManager() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [replacing, setReplacing] = useState<Track | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("site_music_tracks")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) {
      setError(error.message);
    } else {
      setTracks((data || []) as Track[]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const saveTrack = async () => {
    setError("");
    setMessage("");

    if (!title.trim()) {
      setError("Enter a track title.");
      return;
    }

    if (!file && !replacing) {
      setError("Choose an audio file.");
      return;
    }

    if (file && (!ACCEPTED.includes(file.type) || file.size > MAX_SIZE)) {
      setError("Use MP3, M4A, AAC, WAV or OGG audio up to 20 MB.");
      return;
    }

    if (!replacing && tracks.length >= MAX_TRACKS) {
      setError("Only three tracks are allowed. Replace or remove one first.");
      return;
    }

    setBusy(true);
    let uploadedPath: string | null = null;

    try {
      let publicUrl = replacing?.public_url || "";
      let storagePath = replacing?.storage_path || "";

      if (file) {
        const extension = file.name.split(".").pop()?.toLowerCase() || "mp3";

        uploadedPath = `tracks/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(uploadedPath, file, {
            contentType: file.type,
            upsert: false
          });

        if (uploadError) throw uploadError;

        storagePath = uploadedPath;

        publicUrl = supabase.storage
          .from(BUCKET)
          .getPublicUrl(storagePath).data.publicUrl;
      }

      const payload = {
        title: title.trim(),
        artist: artist.trim() || null,
        storage_path: storagePath,
        public_url: publicUrl,
        sort_order: replacing?.sort_order ?? tracks.length,
        active: true
      };

      const result = replacing
        ? await supabase
            .from("site_music_tracks")
            .update(payload)
            .eq("id", replacing.id)
        : await supabase
            .from("site_music_tracks")
            .insert(payload);

      if (result.error) throw result.error;

      if (replacing && uploadedPath && replacing.storage_path) {
        await supabase.storage
          .from(BUCKET)
          .remove([replacing.storage_path]);
      }

      setTitle("");
      setArtist("");
      setFile(null);
      setReplacing(null);

      setMessage(
        replacing ? "Track replaced successfully." : "Track uploaded successfully."
      );

      await load();
    } catch (err) {
      if (uploadedPath) {
        await supabase.storage.from(BUCKET).remove([uploadedPath]);
      }

      setError(
        err instanceof Error ? err.message : "Unable to save this track."
      );
    } finally {
      setBusy(false);
    }
  };

  const removeTrack = async (track: Track) => {
    if (!window.confirm(`Remove "${track.title}" from the website playlist?`)) {
      return;
    }

    setBusy(true);
    setError("");

    const { error } = await supabase
      .from("site_music_tracks")
      .delete()
      .eq("id", track.id);

    if (error) {
      setError(error.message);
    } else {
      await supabase.storage
        .from(BUCKET)
        .remove([track.storage_path]);

      setMessage("Track removed successfully.");

      if (replacing?.id === track.id) {
        setReplacing(null);
        setTitle("");
        setArtist("");
        setFile(null);
      }

      await load();
    }

    setBusy(false);
  };

  const startReplace = (track: Track) => {
    setReplacing(track);
    setTitle(track.title);
    setArtist(track.artist || "");
    setFile(null);
    setError("");
    setMessage("");
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-white/[0.08] bg-[#101e31] p-5 md:p-6">
        <h2 className="text-lg font-bold text-white">
          {replacing ? "Replace music track" : "Add background music"}
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-400">
          Upload up to three tracks. Each track plays for a maximum of three
          minutes before moving to the next one.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="text-sm text-slate-300">
            Track title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              placeholder="Track title"
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#081525] px-4 py-3 text-sm text-white"
            />
          </label>

          <label className="text-sm text-slate-300">
            Artist (optional)
            <input
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              maxLength={100}
              placeholder="Artist name"
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#081525] px-4 py-3 text-sm text-white"
            />
          </label>
        </div>

        <label className="mt-4 block text-sm text-slate-300">
          Audio file — max 20 MB
          <input
            type="file"
            accept="audio/mpeg,audio/mp4,audio/aac,audio/wav,audio/ogg,audio/x-m4a,.mp3,.m4a,.aac,.wav,.ogg"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="mt-2 block w-full rounded-xl border border-white/10 bg-[#081525] p-3 text-sm text-slate-300"
          />
        </label>

        {file && (
          <p className="mt-2 text-xs text-slate-500">
            Selected: {file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={saveTrack}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? "Saving..." : replacing ? "Save replacement" : "Upload track"}
          </button>

          {replacing && (
            <button
              type="button"
              onClick={() => {
                setReplacing(null);
                setTitle("");
                setArtist("");
                setFile(null);
              }}
              className="rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-300"
            >
              Cancel
            </button>
          )}
        </div>

        {message && (
          <p role="status" className="mt-4 text-sm text-emerald-300">
            {message}
          </p>
        )}

        {error && (
          <p role="alert" className="mt-4 text-sm text-rose-300">
            {error}
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-white/[0.08] bg-[#101e31] p-5 md:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-white">Website playlist</h2>
            <p className="mt-1 text-xs text-slate-400">
              {tracks.length} of {MAX_TRACKS} tracks uploaded
            </p>
          </div>

          <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
            3-minute rotation
          </span>
        </div>

        {tracks.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-500">
            No music uploaded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {tracks.map((track, position) => (
              <div
                key={track.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-[#081525] p-4"
              >
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600/15 text-sm font-bold text-blue-300">
                  {position + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">
                    {track.title}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {track.artist || "Unknown artist"}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => startReplace(track)}
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"
                >
                  Replace
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void removeTrack(track)}
                  className="rounded-lg border border-rose-500/20 px-3 py-2 text-xs text-rose-300"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
