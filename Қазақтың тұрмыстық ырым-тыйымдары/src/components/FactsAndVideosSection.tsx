import React, { useEffect, useRef, useState } from "react";
import {
  BookOpenCheck,
  ExternalLink,
  Film,
  FlaskConical,
  Lightbulb,
  Play,
  Sparkles,
} from "lucide-react";
import {
  ETHNO_FACTS,
  ETHNO_VIDEOS,
  type EthnoFactItem,
  type EthnoVideoItem,
} from "../data/yrymData";
import { audioCoordinator } from "../utils/audioCoordinator";
import { KazakhOrnamentDivider } from "./KazakhOrnaments";

interface FactsAndVideosSectionProps {
  onAskAiTopic: (promptText: string, contextTitle: string) => void;
}

export function FactsAndVideosSection({
  onAskAiTopic,
}: FactsAndVideosSectionProps) {
  const [selectedFactId, setSelectedFactId] = useState<string>(ETHNO_FACTS[0].id);
  const [activeVideo, setActiveVideo] = useState<EthnoVideoItem>(ETHNO_VIDEOS[0]);
  const [thumbErrors, setThumbErrors] = useState<Record<string, boolean>>({});
  const pointerInsideIframeRef = useRef(false);

  useEffect(() => {
    const handleWindowBlur = () => {
      if (pointerInsideIframeRef.current) {
        audioCoordinator.requestPlay("video", () => {});
      }
    };
    window.addEventListener("blur", handleWindowBlur);
    return () => window.removeEventListener("blur", handleWindowBlur);
  }, []);

  const handleSelectVideo = (video: EthnoVideoItem) => {
    audioCoordinator.requestPlay("video", () => {});
    setActiveVideo(video);
  };

  const selectedFact: EthnoFactItem =
    ETHNO_FACTS.find((f) => f.id === selectedFactId) ?? ETHNO_FACTS[0];

  return (
    <>
      {/* 1. Қызықты ақпараттар мен этнодеректер */}
      <section
        id="facts"
        className="py-12 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto"
      >
        <KazakhOrnamentDivider className="mb-10" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <div className="text-xs font-medium text-[#9A5B13]">
              Этнопедагогика және ғылым үндестігі
            </div>
            <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] headline-balance">
              Қызықты ақпараттар мен тарихи деректер
            </h2>
            <p className="mt-2 text-sm sm:text-base text-stone-600 leading-relaxed">
              Ата-бабамыздың әрбір тыйым сөзінің астарында терең тарих, табиғат заңы
              және бүгінгі заманауи ғылым дәлелдеген шындық жатыр.
            </p>
          </div>
        </div>

        {/* 6 Interactive Ethno Fact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {ETHNO_FACTS.map((fact, idx) => {
            const isSelected = fact.id === selectedFact.id;
            return (
              <article
                key={fact.id}
                onClick={() => setSelectedFactId(fact.id)}
                className={`rounded-xl border p-5 sm:p-6 transition-all duration-200 cursor-pointer flex flex-col justify-between hover:-translate-y-1 ${
                  isSelected
                    ? "bg-[#F3EFE6] border-[#1D4E6E] shadow-sm"
                    : "bg-white border-stone-200 hover:border-stone-300"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#9A5B13]">
                      {fact.badge}
                    </span>
                    <span className="font-mono text-stone-400 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-serif text-lg font-bold text-[#1C1917] leading-snug">
                    {fact.title}
                  </h3>

                  <p className="mt-2.5 text-sm text-stone-700 leading-relaxed">
                    {fact.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-stone-200/80 space-y-2.5">
                  <div className="flex items-start gap-2 text-xs text-[#1D4E6E]">
                    <FlaskConical className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      <strong>Ғылыммен байланысы:</strong> {fact.modernScienceLink}
                    </span>
                  </div>
                  <div className="rounded-lg bg-white/80 border border-stone-200/70 p-2.5 text-xs text-stone-700 flex items-start gap-2">
                    <Lightbulb className="w-3.5 h-3.5 text-[#9A5B13] shrink-0 mt-0.5" />
                    <span>{fact.funFact}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Interactive Deep-Dive Callout Bar */}
        <div className="mt-6 rounded-xl bg-[#1D4E6E] text-[#FBF9F5] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-white/10 text-[#F5D79A] flex items-center justify-center shrink-0">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-[#F5D79A] font-medium">
                Таңдалған дерек · {selectedFact.badge}
              </div>
              <h3 className="font-serif text-lg font-bold text-white mt-0.5">
                {selectedFact.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#E4ECF2] mt-1">
                Осы тақырып бойынша зерттеу жобасына арналған қосымша дәйектер мен
                мысалдарды ИИ көмекшіден сұрап біліңіз.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onAskAiTopic(
                `«${selectedFact.title}» тақырыбы бойынша мектеп зерттеу жобасына арналған қызықты тарихи және ғылыми деректер айтып беріңізші.`,
                selectedFact.title
              )
            }
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#9A5B13] hover:bg-[#7F490D] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>ИИ-ден тереңірек сұрау</span>
          </button>
        </div>
      </section>

      {/* 2. Танымдық бейнематериалдар */}
      <section
        id="videos"
        className="py-12 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto"
      >
        <KazakhOrnamentDivider className="mb-10" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A5B13]">
              <Film className="w-3.5 h-3.5" />
              <span>Бейнекітапхана</span>
            </div>
            <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] headline-balance">
              Танымдық бейнематериалдар
            </h2>
            <p className="mt-2 text-sm sm:text-base text-stone-600 leading-relaxed">
              Қазақ телеарналары мен білім арналарының ырым-тыйымдар туралы танымдық
              бейнебағдарламаларын тікелей осы жерден тамашалаңыз.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Video Stage */}
          <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white overflow-hidden">
            <div
              className="relative aspect-video w-full bg-[#1C1917]"
              onMouseEnter={() => {
                pointerInsideIframeRef.current = true;
              }}
              onMouseLeave={() => {
                pointerInsideIframeRef.current = false;
              }}
            >
              <iframe
                key={activeVideo.youtubeId}
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?rel=0`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#9A5B13]">
                  {activeVideo.topicTag} · {activeVideo.channel}
                </span>
                <a
                  href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#1D4E6E] hover:underline font-medium"
                >
                  <span>YouTube-та ашу</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <h3 className="mt-2 font-serif text-xl sm:text-2xl font-bold text-[#1C1917]">
                {activeVideo.title}
              </h3>

              <p className="mt-2 text-sm text-stone-700 leading-relaxed">
                {activeVideo.description}
              </p>

              <div className="mt-4 rounded-xl bg-[#F3EFE6] border border-stone-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-stone-700 leading-relaxed">
                  <strong className="text-[#1C1917]">Негізгі ой: </strong>
                  {activeVideo.keyTakeaway}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onAskAiTopic(
                      `«${activeVideo.title}» бейнематериалы тақырыбы бойынша оқушылармен талқылауға арналған 3 қызықты сұрақ пен қысқаша қорытынды жазып беріңізші.`,
                      activeVideo.title
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1D4E6E] hover:bg-[#143850] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#E7C896]" />
                  <span>ИИ-мен талқылау</span>
                </button>
              </div>
            </div>
          </div>

          {/* Video Playlist Selector */}
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 px-1">
              Бейнелер тізімі ({ETHNO_VIDEOS.length})
            </div>
            {ETHNO_VIDEOS.map((video, index) => {
              const isActive = video.id === activeVideo.id;
              const thumbFailed = Boolean(thumbErrors[video.id]);
              return (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => handleSelectVideo(video)}
                  className={`w-full text-left rounded-xl border p-3 transition-all duration-200 flex items-start gap-3.5 cursor-pointer ${
                    isActive
                      ? "bg-[#F3EFE6] border-[#1D4E6E] shadow-sm"
                      : "bg-white border-stone-200 hover:border-stone-300 hover:bg-[#FBF9F5]"
                  }`}
                >
                  <div className="relative w-28 sm:w-32 aspect-video rounded-lg overflow-hidden bg-stone-900 shrink-0">
                    {!thumbFailed ? (
                      <img
                        src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`}
                        alt={video.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setThumbErrors((prev) => ({
                            ...prev,
                            [video.id]: true,
                          }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#1D4E6E] text-white">
                        <Film className="w-5 h-5" />
                      </div>
                    )}
                    <div
                      className={`absolute inset-0 flex items-center justify-center transition-colors ${
                        isActive ? "bg-stone-950/35" : "bg-stone-950/25"
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center ${
                          isActive
                            ? "bg-[#9A5B13] text-white"
                            : "bg-white/90 text-[#1C1917]"
                        }`}
                      >
                        <Play className="w-3.5 h-3.5 ml-0.5" />
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                      <span className="text-[#9A5B13] truncate">
                        {video.topicTag}
                      </span>
                      <span className="font-mono text-stone-400 tabular-nums shrink-0">
                        0{index + 1}
                      </span>
                    </div>
                    <h4 className="mt-1 font-serif text-sm font-bold text-[#1C1917] leading-snug line-clamp-2">
                      {video.title}
                    </h4>
                    <div className="mt-1 text-xs text-stone-500 truncate">
                      {video.channel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
