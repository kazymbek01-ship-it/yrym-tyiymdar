import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageSquareText,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  X,
} from "lucide-react";
import type { YrymCategory, YrymItem } from "../data/yrymData";
import { buildYrymNarrationText } from "../utils/studyLogic";
import { audioCoordinator } from "../utils/audioCoordinator";
import { KazakhOrnamentDivider } from "./KazakhOrnaments";

interface YrymDetailModalProps {
  item: YrymItem | null;
  category: YrymCategory | null;
  isRead: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  onClose: () => void;
  onToggleRead: (id: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onAskAi: (item: YrymItem) => void;
}

type AudioStatus = "idle" | "loading" | "playing" | "paused" | "error";

// Client-side WAV audio cache per yrym item ID so re-opening is instant
const clientAudioCache = new Map<string, string>();

export function YrymDetailModal({
  item,
  category,
  isRead,
  hasPrev,
  hasNext,
  onClose,
  onToggleRead,
  onPrev,
  onNext,
  onAskAi,
}: YrymDetailModalProps) {
  const [audioStatus, setAudioStatus] = useState<AudioStatus>("idle");
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState(0);
  const [autoPlayOnOpen, setAutoPlayOnOpen] = useState(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeRequestIdRef = useRef<string | null>(null);

  const stopAndCleanupAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    audioCoordinator.clearActive("yrym");
  }, []);

  const fetchFallbackYrymAudio = useCallback(async (targetItem: YrymItem) => {
    const cached = clientAudioCache.get(targetItem.id);
    if (cached) return cached;

    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: targetItem.id,
        voice: "Kore",
        text: buildYrymNarrationText(targetItem),
      }),
    });

    const data = (await response.json()) as {
      audioBase64?: string;
      mimeType?: string;
      error?: string;
    };

    if (!response.ok || !data.audioBase64) {
      throw new Error(
        data.error || "Аудио түсіндірмені жүктеу мүмкін болмады."
      );
    }

    const wavUrl = `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`;
    clientAudioCache.set(targetItem.id, wavUrl);
    return wavUrl;
  }, []);

  const attachYrymAudioListeners = useCallback((audio: HTMLAudioElement) => {
    audio.addEventListener("timeupdate", () => {
      if (audio.duration > 0) {
        setAudioProgress(
          Math.min(100, Math.round((audio.currentTime / audio.duration) * 100))
        );
      }
    });

    audio.addEventListener("ended", () => {
      setAudioStatus("paused");
      setAudioProgress(100);
      audioCoordinator.clearActive("yrym");
    });

    audio.addEventListener("pause", () => {
      if (!audio.ended) {
        audioCoordinator.clearActive("yrym");
      }
    });

    audio.addEventListener("play", () => {
      audioCoordinator.requestPlay("yrym", () => {
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
        }
        setAudioStatus("paused");
      });
    });
  }, []);

  const loadAndPlayAudio = useCallback(
    async (targetItem: YrymItem, shouldAutoPlay: boolean) => {
      stopAndCleanupAudio();
      setAudioError(null);
      setAudioProgress(0);

      if (!shouldAutoPlay) {
        setAudioStatus("idle");
        return;
      }

      const requestId = targetItem.id;
      activeRequestIdRef.current = requestId;

      // Immediately stop any background dombra music or Ata narration before playing yrym TTS
      audioCoordinator.requestPlay("yrym", () => {
        activeRequestIdRef.current = null;
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
        }
        setAudioStatus((prev) =>
          prev === "playing" || prev === "loading" ? "paused" : prev
        );
      });

      const staticUrl = `/src/assets/audio/tts/${targetItem.id}.mp3`;
      const primaryUrl = clientAudioCache.get(targetItem.id) ?? staticUrl;

      try {
        setAudioStatus("loading");
        const audio = new Audio(primaryUrl);
        audio.preload = "auto";
        audioRef.current = audio;
        attachYrymAudioListeners(audio);

        await audio.play();
        if (activeRequestIdRef.current === requestId) {
          setAudioStatus("playing");
        }
      } catch (primaryErr: unknown) {
        if (activeRequestIdRef.current !== requestId) return;

        if (
          primaryErr instanceof DOMException &&
          primaryErr.name === "NotAllowedError"
        ) {
          audioCoordinator.clearActive("yrym");
          setAudioStatus("paused");
          return;
        }

        // Static file failed: fall back to dynamic /api/tts
        try {
          const fallbackUrl = await fetchFallbackYrymAudio(targetItem);
          if (activeRequestIdRef.current !== requestId) return;

          const fallbackAudio = new Audio(fallbackUrl);
          audioRef.current = fallbackAudio;
          attachYrymAudioListeners(fallbackAudio);

          await fallbackAudio.play();
          if (activeRequestIdRef.current === requestId) {
            setAudioStatus("playing");
          }
        } catch (err: unknown) {
          if (activeRequestIdRef.current !== requestId) return;
          audioCoordinator.clearActive("yrym");
          const msg =
            err instanceof Error
              ? err.message
              : "Аудио ойнату кезінде қате шықты.";
          if (
            msg.toLowerCase().includes("notallowederror") ||
            msg.includes("play()")
          ) {
            setAudioStatus("paused");
          } else {
            setAudioStatus("error");
            setAudioError(msg);
          }
        }
      }
    },
    [attachYrymAudioListeners, fetchFallbackYrymAudio, stopAndCleanupAudio]
  );

  // Trigger Kazakh audio explanation whenever a card is opened or switched
  useEffect(() => {
    if (!item) {
      activeRequestIdRef.current = null;
      stopAndCleanupAudio();
      setAudioStatus("idle");
      setAudioProgress(0);
      return;
    }

    void loadAndPlayAudio(item, autoPlayOnOpen);

    return () => {
      activeRequestIdRef.current = null;
      stopAndCleanupAudio();
    };
  }, [item, autoPlayOnOpen, loadAndPlayAudio, stopAndCleanupAudio]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev) onPrev();
      if (e.key === "ArrowRight" && hasNext) onNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [item, hasPrev, hasNext, onClose, onPrev, onNext]);

  const handleTogglePlayPause = async () => {
    if (!item) return;

    if (audioStatus === "playing" && audioRef.current) {
      audioRef.current.pause();
      setAudioStatus("paused");
      return;
    }

    if (audioStatus === "paused" && audioRef.current) {
      try {
        if (audioRef.current.ended) {
          audioRef.current.currentTime = 0;
        }
        await audioRef.current.play();
        setAudioStatus("playing");
      } catch {
        void loadAndPlayAudio(item, true);
      }
      return;
    }

    void loadAndPlayAudio(item, true);
  };

  const handleReplay = async () => {
    if (!item) return;
    if (audioRef.current) {
      try {
        audioRef.current.currentTime = 0;
        await audioRef.current.play();
        setAudioStatus("playing");
        return;
      } catch {
        // Fall through to reload
      }
    }
    void loadAndPlayAudio(item, true);
  };

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="yrym-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#FBF9F5] border border-stone-300 shadow-xl p-5 sm:p-6 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Metadata & Close */}
        <div className="flex items-start justify-between gap-4">
          <div className="text-xs font-medium text-[#9A5B13]">
            {category ? `${category.orderNumber}. ${category.title}` : ""}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Терезені жабу"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-stone-300 text-stone-700 hover:bg-[#F3EFE6] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h2
          id="yrym-modal-title"
          className="mt-1.5 font-serif text-2xl sm:text-[28px] font-bold text-[#1C1917] headline-balance"
        >
          {item.title}
        </h2>

        <p className="mt-1.5 text-sm sm:text-base text-stone-700 leading-relaxed font-medium">
          {item.shortMeaning}
        </p>

        {/* Kazakh Audio Explanation Player */}
        <div className="mt-3.5 rounded-xl border border-[#1D4E6E]/25 bg-[#1D4E6E]/6 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={handleTogglePlayPause}
                disabled={audioStatus === "loading"}
                aria-label={
                  audioStatus === "playing"
                    ? "Аудио түсіндірмені кідірту"
                    : "Аудио түсіндірмені тыңдау"
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1D4E6E] hover:bg-[#143850] disabled:opacity-60 text-white text-xs font-medium transition-colors shrink-0 cursor-pointer"
              >
                {audioStatus === "loading" ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Дайындалуда...</span>
                  </>
                ) : audioStatus === "playing" ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Кідірту</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Тыңдау (Қазақша)</span>
                  </>
                )}
              </button>

              {(audioStatus === "playing" || audioStatus === "paused") && (
                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Қайта тыңдау"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-[#F3EFE6] text-xs font-medium text-stone-700 transition-colors shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Қайта</span>
                </button>
              )}

              <div className="flex items-center gap-1.5 text-xs font-medium text-[#1D4E6E] truncate">
                <Volume2 className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {audioStatus === "playing"
                    ? "Қазақша аудио түсіндірме ойнап тұр..."
                    : audioStatus === "loading"
                    ? "Қазақша дауыс жүктелуде..."
                    : "Қазақша аудио түсіндірме"}
                </span>
              </div>
            </div>

            <label className="inline-flex items-center gap-1.5 text-[11px] text-stone-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoPlayOnOpen}
                onChange={(e) => setAutoPlayOnOpen(e.target.checked)}
                className="accent-[#1D4E6E] cursor-pointer"
              />
              <span>Ашқанда автоматты ойнату</span>
            </label>
          </div>

          {/* Playback Progress Bar */}
          {(audioStatus === "playing" || audioStatus === "paused") && (
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-stone-300/70 overflow-hidden">
              <div
                className="h-full bg-[#1D4E6E] transition-all duration-200"
                style={{ width: `${audioProgress}%` }}
              />
            </div>
          )}

          {/* Error state */}
          {audioStatus === "error" && audioError && (
            <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-[#8C3B22]">
              <span>{audioError}</span>
              <button
                type="button"
                onClick={() => void loadAndPlayAudio(item, true)}
                className="px-2.5 py-1 rounded bg-[#8C3B22] text-white text-[11px] font-medium shrink-0 cursor-pointer"
              >
                Қайта жүктеу
              </button>
            </div>
          )}
        </div>

        <KazakhOrnamentDivider className="my-3.5" />

        {/* Three Analytical Layers */}
        <div className="space-y-2.5">
          <div className="rounded-xl bg-[#F3EFE6] border border-stone-200 p-3.5 sm:p-4">
            <h3 className="text-xs font-semibold text-[#1D4E6E] uppercase tracking-wider">
              Тәрбиелік мағынасы
            </h3>
            <p className="mt-1 text-sm text-stone-800 leading-relaxed">
              {item.educationalMeaning}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-stone-200 p-3.5 sm:p-4">
            <h3 className="text-xs font-semibold text-[#9A5B13] uppercase tracking-wider">
              Тарихи тамыры
            </h3>
            <p className="mt-1 text-sm text-stone-800 leading-relaxed">
              {item.historicalRoot}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-stone-200 p-3.5 sm:p-4">
            <h3 className="text-xs font-semibold text-[#1D4E6E] uppercase tracking-wider">
              Практикалық мәні
            </h3>
            <p className="mt-1 text-sm text-stone-800 leading-relaxed">
              {item.practicalMeaning}
            </p>
          </div>

          <div className="rounded-xl bg-[#F3EFE6]/70 border border-stone-200 p-3.5 sm:p-4">
            <h3 className="text-xs font-semibold text-stone-700 uppercase tracking-wider">
              Оқушыға өмірлік мысал
            </h3>
            <p className="mt-1 text-sm text-stone-800 leading-relaxed">
              {item.studentExample}
            </p>
            <p className="mt-2 pt-2 border-t border-stone-300/70 font-serif italic text-sm text-[#8C3B22]">
              {item.proverb}
            </p>
          </div>
        </div>

        {/* Action Footer */}
        <div className="mt-4 pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onToggleRead(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                isRead
                  ? "bg-emerald-800 text-white hover:bg-emerald-900"
                  : "bg-[#1D4E6E] text-[#FBF9F5] hover:bg-[#143850]"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isRead ? "Оқып шықтым" : "Оқылды деп белгілеу"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onAskAi(item);
                onClose();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-stone-300 bg-white hover:bg-[#F3EFE6] text-stone-800 text-sm font-medium transition-colors cursor-pointer"
            >
              <MessageSquareText className="w-4 h-4 text-[#1D4E6E]" />
              <span>ИИ көмекшіден сұрау</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              disabled={!hasPrev}
              aria-label="Алдыңғы ырым"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-stone-300 bg-white hover:bg-[#F3EFE6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!hasNext}
              aria-label="Келесі ырым"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-stone-300 bg-white hover:bg-[#F3EFE6] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
