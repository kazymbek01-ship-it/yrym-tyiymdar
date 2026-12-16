import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Pause, Play, RotateCcw, Volume2, X } from "lucide-react";
import { audioCoordinator } from "../utils/audioCoordinator";
import {
  getAtaPageGuide,
  type AtaPageGuide,
  type PageSectionKey,
} from "../utils/studyLogic";

type AtaAudioStatus = "idle" | "loading" | "playing" | "paused" | "error";

// Client-side WAV cache keyed by page section ID
const ataAudioCache = new Map<string, string>();

const SECTION_ORDER: PageSectionKey[] = [
  "top",
  "sections",
  "facts",
  "videos",
  "quiz",
];

function detectCurrentSection(): PageSectionKey {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return "top";
  }

  const threshold = window.innerHeight * 0.45;
  let current: PageSectionKey = "top";

  for (const key of SECTION_ORDER) {
    const el = document.getElementById(key);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= threshold) {
      current = key;
    }
  }

  return current;
}

export function AtaGuideWidget() {
  const [panelOpen, setPanelOpen] = useState(false);
  const [status, setStatus] = useState<AtaAudioStatus>("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [activeGuide, setActiveGuide] = useState<AtaPageGuide>(() =>
    getAtaPageGuide("top")
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeNonceRef = useRef(0);

  const stopAudioOnly = useCallback(() => {
    activeNonceRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    audioCoordinator.clearActive("ata");
  }, []);

  const pauseFromCoordinator = useCallback(() => {
    activeNonceRef.current += 1;
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
    setStatus((prev) =>
      prev === "playing" || prev === "loading" ? "paused" : prev
    );
  }, []);

  useEffect(() => {
    return () => {
      stopAudioOnly();
    };
  }, [stopAudioOnly]);

  const fetchFallbackTtsUrl = useCallback(async (guide: AtaPageGuide) => {
    const cached = ataAudioCache.get(guide.id);
    if (cached) return cached;

    const response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: `ata-${guide.id}`,
        voice: "Charon",
        style:
          "Wise, warm, kindly elderly Kazakh grandfather speaking clearly and thoughtfully in Kazakh to school students",
        text: guide.script,
      }),
    });

    const data = (await response.json()) as {
      audioBase64?: string;
      mimeType?: string;
      error?: string;
    };

    if (!response.ok || !data.audioBase64) {
      throw new Error(
        data.error || "Ата түсіндірмесін жүктеу мүмкін болмады."
      );
    }

    const wavUrl = `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`;
    ataAudioCache.set(guide.id, wavUrl);
    return wavUrl;
  }, []);

  const attachAudioListeners = useCallback(
    (audio: HTMLAudioElement) => {
      audio.addEventListener("timeupdate", () => {
        if (audio.duration > 0) {
          setProgress(
            Math.min(100, Math.round((audio.currentTime / audio.duration) * 100))
          );
        }
      });

      audio.addEventListener("ended", () => {
        setStatus("paused");
        setProgress(100);
        audioCoordinator.clearActive("ata");
      });

      audio.addEventListener("pause", () => {
        if (!audio.ended) {
          audioCoordinator.clearActive("ata");
        }
      });

      audio.addEventListener("play", () => {
        audioCoordinator.requestPlay("ata", pauseFromCoordinator);
      });
    },
    [pauseFromCoordinator]
  );

  const playSectionGuide = useCallback(
    async (sectionKey: PageSectionKey) => {
      const guide = getAtaPageGuide(sectionKey);
      setActiveGuide(guide);
      setPanelOpen(true);
      setErrorMsg(null);
      setProgress(0);

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }

      const nonce = ++activeNonceRef.current;

      // Immediately stop background dombra music, yrym modal audio, or video audio
      audioCoordinator.requestPlay("ata", pauseFromCoordinator);

      const staticUrl = `/src/assets/audio/tts/ata-${guide.id}.mp3`;
      const primaryUrl = ataAudioCache.get(guide.id) ?? staticUrl;

      try {
        setStatus("loading");
        const audio = new Audio(primaryUrl);
        audio.preload = "auto";
        audioRef.current = audio;
        attachAudioListeners(audio);

        await audio.play();
        if (activeNonceRef.current === nonce) {
          setStatus("playing");
        }
      } catch (primaryErr: unknown) {
        if (activeNonceRef.current !== nonce) return;

        if (
          primaryErr instanceof DOMException &&
          primaryErr.name === "NotAllowedError"
        ) {
          audioCoordinator.clearActive("ata");
          setStatus("paused");
          return;
        }

        // Static file failed: fall back to /api/tts dynamically
        try {
          const fallbackUrl = await fetchFallbackTtsUrl(guide);
          if (activeNonceRef.current !== nonce) return;

          const fallbackAudio = new Audio(fallbackUrl);
          audioRef.current = fallbackAudio;
          attachAudioListeners(fallbackAudio);
          await fallbackAudio.play();

          if (activeNonceRef.current === nonce) {
            setStatus("playing");
          }
        } catch (err: unknown) {
          if (activeNonceRef.current !== nonce) return;
          audioCoordinator.clearActive("ata");
          const msg =
            err instanceof Error
              ? err.message
              : "Ата аудиосын ойнату кезінде қате шықты.";
          if (
            msg.toLowerCase().includes("notallowederror") ||
            msg.includes("play()")
          ) {
            setStatus("paused");
          } else {
            setStatus("error");
            setErrorMsg(msg);
          }
        }
      }
    },
    [attachAudioListeners, fetchFallbackTtsUrl, pauseFromCoordinator]
  );

  const handleAtaAvatarClick = () => {
    const visibleSection = detectCurrentSection();

    if (
      status === "playing" &&
      activeGuide.id === visibleSection &&
      audioRef.current
    ) {
      audioRef.current.pause();
      setStatus("paused");
      return;
    }

    if (
      status === "paused" &&
      activeGuide.id === visibleSection &&
      audioRef.current
    ) {
      if (audioRef.current.ended) {
        audioRef.current.currentTime = 0;
      }
      audioCoordinator.requestPlay("ata", pauseFromCoordinator);
      void audioRef.current.play().then(() => setStatus("playing"));
      return;
    }

    void playSectionGuide(visibleSection);
  };

  const handleTogglePlayPause = async () => {
    if (status === "playing" && audioRef.current) {
      audioRef.current.pause();
      setStatus("paused");
      return;
    }

    if (status === "paused" && audioRef.current) {
      try {
        if (audioRef.current.ended) {
          audioRef.current.currentTime = 0;
        }
        audioCoordinator.requestPlay("ata", pauseFromCoordinator);
        await audioRef.current.play();
        setStatus("playing");
      } catch {
        void playSectionGuide(activeGuide.id);
      }
      return;
    }

    void playSectionGuide(detectCurrentSection());
  };

  const handleReplay = async () => {
    if (audioRef.current) {
      try {
        audioRef.current.currentTime = 0;
        audioCoordinator.requestPlay("ata", pauseFromCoordinator);
        await audioRef.current.play();
        setStatus("playing");
        return;
      } catch {
        // Fall through
      }
    }
    void playSectionGuide(activeGuide.id);
  };

  const handleClosePanel = () => {
    stopAudioOnly();
    setStatus("idle");
    setProgress(0);
    setPanelOpen(false);
  };

  const isSpeaking = status === "playing" || status === "loading";

  return (
    <div
      data-ata-guide="true"
      className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 flex flex-col items-start gap-2.5 no-print"
    >
      {/* Speech Bubble Card when Active */}
      {panelOpen && (
        <div
          role="region"
          aria-label="Ата түсіндірмесі"
          className="w-[290px] sm:w-[320px] rounded-2xl border border-stone-300 bg-[#FBF9F5]/95 backdrop-blur-sm shadow-xl p-3.5 animate-scale-in"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#9A5B13]">
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                <span>Ата түсіндірмесі · {activeGuide.label}</span>
              </div>
              <p className="mt-1 text-xs text-stone-700 leading-relaxed line-clamp-3">
                {activeGuide.script}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClosePanel}
              aria-label="Ата түсіндірмесін жабу"
              className="w-7 h-7 rounded-lg border border-stone-200 hover:bg-[#F3EFE6] text-stone-600 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void handleTogglePlayPause()}
                disabled={status === "loading"}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1D4E6E] hover:bg-[#143850] disabled:opacity-60 text-white text-xs font-medium transition-colors cursor-pointer"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Дайындалуда...</span>
                  </>
                ) : status === "playing" ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Кідірту</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Тыңдау</span>
                  </>
                )}
              </button>

              {(status === "playing" || status === "paused") && (
                <button
                  type="button"
                  onClick={() => void handleReplay()}
                  aria-label="Қайта тыңдау"
                  className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-stone-300 bg-white hover:bg-[#F3EFE6] text-stone-700 text-xs font-medium transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Қайта</span>
                </button>
              )}
            </div>

            <span className="text-[11px] font-medium text-[#1D4E6E]">
              {status === "playing"
                ? "Ата сөйлеп тұр..."
                : status === "loading"
                ? "Жүктелуде..."
                : status === "error"
                ? "Қате"
                : "Кідіртілді"}
            </span>
          </div>

          {(status === "playing" || status === "paused") && (
            <div className="mt-2 h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
              <div
                className="h-full bg-[#9A5B13] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {status === "error" && errorMsg && (
            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#8C3B22]">
              <span className="truncate">{errorMsg}</span>
              <button
                type="button"
                onClick={() => void playSectionGuide(activeGuide.id)}
                className="px-2 py-1 rounded bg-[#8C3B22] text-white shrink-0 cursor-pointer"
              >
                Қайталап көру
              </button>
            </div>
          )}
        </div>
      )}

      {/* Animated Moving Kazakh Ata Button */}
      <button
        type="button"
        onClick={handleAtaAvatarClick}
        aria-label="Ата түсіндірмесін тыңдау — осы бет туралы аудио"
        className={`group flex items-center gap-2.5 pr-3.5 pl-1.5 py-1.5 rounded-2xl border shadow-lg transition-colors cursor-pointer ${
          isSpeaking
            ? "bg-[#1D4E6E] border-[#E7C896] text-white"
            : "bg-[#FBF9F5]/95 hover:bg-[#F3EFE6] border-[#9A5B13]/45 text-[#1C1917]"
        }`}
      >
        <div className="relative shrink-0">
          {isSpeaking && (
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border-2 border-[#E7C896] animate-ata-ring pointer-events-none"
            />
          )}
          <div
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-[#9A5B13] bg-[#F3EFE6] shadow-sm ${
              isSpeaking ? "animate-ata-speak" : "animate-ata-float"
            }`}
          >
            <img
              src="/src/assets/images/kazakh_ata_guide_1797427938397.jpg"
              alt="Ақсақал ата бейнесі"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>

        <div className="text-left leading-tight">
          <div
            className={`text-xs sm:text-sm font-serif font-bold ${
              isSpeaking ? "text-white" : "text-[#1C1917]"
            }`}
          >
            Ата түсіндірмесі
          </div>
          <div
            className={`mt-0.5 flex items-center gap-1 text-[11px] font-medium ${
              isSpeaking ? "text-[#F5D79A]" : "text-[#9A5B13]"
            }`}
          >
            <Volume2 className="w-3 h-3 shrink-0" />
            <span>
              {status === "playing"
                ? "Ата сөйлеп тұр..."
                : status === "loading"
                ? "Дайындалуда..."
                : "Осы бетті тыңдау"}
            </span>
          </div>
        </div>
      </button>
    </div>
  );
}
