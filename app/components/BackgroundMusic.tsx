
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabase-browser";

type Track = {
  id: string;
  title: string;
  artist: string | null;
  public_url: string;
  sort_order: number;
};

const ROTATION_TIME = 180_000;

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [tracks, setTracks] = useState<Track[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.35);
  const [loading, setLoading] = useState(true);

  const current = tracks[index];

  // Load saved preferences and playlist.
  useEffect(() => {
    setMuted(localStorage.getItem("mosco-music-muted") === "true");

    const savedVolume = Number(
      localStorage.getItem("mosco-music-volume")
    );

    if (
      Number.isFinite(savedVolume) &&
      savedVolume >= 0 &&
      savedVolume <= 1
    ) {
      setVolume(savedVolume);
    }

    let alive = true;

    const loadTracks = async () => {
      try {
        const { data, error } = await supabase
          .from("site_music_tracks")
          .select("id,title,artist,public_url,sort_order")
          .eq("active", true)
          .order("sort_order", { ascending: true })
          .limit(3);

        if (error) {
          console.error("Music playlist:", error.message);
          return;
        }

        if (alive) {
          setTracks((data || []) as Track[]);
        }
      } catch (error) {
        console.error("Failed to load music:", error);
      } finally {
        if (alive) {
          setLoading(false);
        }
      }
    };

    void loadTracks();

    return () => {
      alive = false;
    };
  }, []);

  // Apply volume and mute settings.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = null;
  }, []);

  const nextTrack = useCallback(() => {
    setIndex((currentIndex) =>
      tracks.length ? (currentIndex + 1) % tracks.length : 0
    );
  }, [tracks.length]);

  // Load a new audio source when the selected track changes.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current) return;

    audio.src = current.public_url;
    audio.load();
  }, [current?.public_url]);

  // Start or pause playback when state changes.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !current) return;

    if (playing) {
      audio.play().catch((error) => {
        console.error("Music playback failed:", error);
        setPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [playing, current?.id]);

  // Rotate tracks after three minutes of playback.
  useEffect(() => {
    const audio = audioRef.current;

    if (!audio || !current || !playing) {
      stopTimer();
      return;
    }

    stopTimer();

    timerRef.current = setTimeout(() => {
      nextTrack();
    }, ROTATION_TIME);

    return stopTimer;
  }, [current?.id, playing, nextTrack, stopTimer]);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio || !current) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }

    try {
      await audio.play();
      setPlaying(true);
    } catch (error) {
      console.error("Unable to start music:", error);
      setPlaying(false);
    }
  };

  if (loading || tracks.length === 0) return null;

  return (
    <aside
      className="fixed bottom-4 right-4 z-[80] w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-blue-400/20 bg-[#081525]/95 p-3 text-white shadow-2xl backdrop-blur-xl"
      aria-label="Background music player"
    >
      <audio
        ref={audioRef}
        preload="none"
        onEnded={nextTrack}
      />

      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-600/20 text-xl text-blue-300">
          ♫
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">
            {current?.title}
          </p>
          <p className="truncate text-xs text-slate-400">
            {current?.artist || "MOSCO Developer"}
          </p>
        </div>

        <button
          type="button"
          onClick={togglePlayback}
          className="grid h-10 w-10 place-items-center rounded-full bg-blue-600 font-bold hover:bg-blue-500"
          aria-label={playing ? "Pause music" : "Play music"}
        >
          {playing ? "Ⅱ" : "▶"}
        </button>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            const value = !muted;
            setMuted(value);
            localStorage.setItem(
              "mosco-music-muted",
              String(value)
            );
          }}
          className="text-xs text-slate-300"
        >
          {muted ? "Unmute" : "Mute"}
        </button>

        <input
          aria-label="Music volume"
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(event) => {
            const value = Number(event.target.value);
            setVolume(value);
            localStorage.setItem(
              "mosco-music-volume",
              String(value)
            );
          }}
          className="min-w-0 flex-1 accent-blue-500"
        />

        <span className="w-9 text-right text-xs text-slate-400">
          {Math.round(volume * 100)}%
        </span>
      </div>

      <p className="mt-2 text-[10px] text-slate-500">
        Tap play to enable music. Tracks rotate every three minutes.
      </p>
    </aside>
  );
}
