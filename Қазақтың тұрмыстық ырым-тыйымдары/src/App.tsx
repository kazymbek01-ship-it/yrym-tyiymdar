import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  YRYM_CATEGORIES,
  YRYM_ITEMS,
  type YrymItem,
} from "./data/yrymData";
import {
  calculateStudyProgress,
  filterYrymItems,
  type FilterCategory,
} from "./utils/studyLogic";
import { ethnoMusicPlayer } from "./utils/ethnoMusicPlayer";
import { audioCoordinator } from "./utils/audioCoordinator";
import { Header } from "./components/Header";
import { HeroSection, type ProjectCredits } from "./components/HeroSection";
import { YrymExplorer } from "./components/YrymExplorer";
import { DailyWisdomAndScenarios } from "./components/DailyWisdomAndScenarios";
import { FactsAndVideosSection } from "./components/FactsAndVideosSection";
import { YrymDetailModal } from "./components/YrymDetailModal";
import { QuizSection } from "./components/QuizSection";
import { AiAssistantPanel } from "./components/AiAssistantPanel";
import { AtaGuideWidget } from "./components/AtaGuideWidget";

const STORAGE_KEY = "kazakh_yrym_read_ids_v1";

const PROJECT_CREDITS: ProjectCredits = {
  schoolName: "Абай Құнанбайұлы атындағы №87 мектеп-гимназия",
  supervisorName: "Жакипбекова Асемгул Бакиевна",
  studentName: "Тұрар Аңсар",
};

export default function App() {
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeItem, setActiveItem] = useState<YrymItem | null>(null);
  const [readIds, setReadIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === "string")
        : [];
    } catch {
      return [];
    }
  });

  const [musicState, setMusicState] = useState({ isPlaying: false, volume: 0.24 });
  const userToggledMusicRef = useRef(false);

  const [desktopAiOpen, setDesktopAiOpen] = useState(true);
  const [mobileAiOpen, setMobileAiOpen] = useState(false);
  const [aiExternalPrompt, setAiExternalPrompt] = useState<{
    text: string;
    contextTitle?: string;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [readIds]);

  useEffect(() => {
    const unsubscribe = ethnoMusicPlayer.subscribe(setMusicState);

    // Start ambient dombra background music softly on first user interaction
    // unless the user clicked another audio source (Ata, yrym card, or music toggle)
    const handleFirstInteraction = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.closest?.('[data-music-toggle="true"]') ||
        target?.closest?.('[data-ata-guide="true"]') ||
        target?.closest?.("#sections button")
      ) {
        return;
      }
      if (!userToggledMusicRef.current && !audioCoordinator.getActiveSource()) {
        void ethnoMusicPlayer.start();
      }
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };

    window.addEventListener("pointerdown", handleFirstInteraction, {
      passive: true,
    });
    window.addEventListener("keydown", handleFirstInteraction, {
      passive: true,
    });

    return () => {
      unsubscribe();
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, []);

  const filteredItems = useMemo(
    () => filterYrymItems(YRYM_ITEMS, selectedCategory, searchQuery),
    [selectedCategory, searchQuery]
  );

  const progress = useMemo(
    () => calculateStudyProgress(readIds, YRYM_ITEMS),
    [readIds]
  );

  const activeCategory = useMemo(
    () =>
      activeItem
        ? YRYM_CATEGORIES.find((c) => c.id === activeItem.categoryId) ?? null
        : null,
    [activeItem]
  );

  const activeIndex = useMemo(
    () =>
      activeItem ? filteredItems.findIndex((i) => i.id === activeItem.id) : -1,
    [activeItem, filteredItems]
  );

  const handleToggleRead = (id: string) => {
    setReadIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleOpenItem = (item: YrymItem) => {
    setActiveItem(item);
  };

  const handleAskAiAboutItem = (item: YrymItem) => {
    setDesktopAiOpen(true);
    if (window.innerWidth < 1280) {
      setMobileAiOpen(true);
    }
    setAiExternalPrompt({
      text: `«${item.title}» ырым-тыйымы туралы мектеп оқушысына қызықты қосымша мысал мен тарихи дерек айтып беріңізші.`,
      contextTitle: item.title,
      nonce: Date.now(),
    });
  };

  const handleAskAiTopic = (promptText: string, contextTitle: string) => {
    setDesktopAiOpen(true);
    if (window.innerWidth < 1280) {
      setMobileAiOpen(true);
    }
    setAiExternalPrompt({
      text: promptText,
      contextTitle,
      nonce: Date.now(),
    });
  };

  const handleToggleAiFromFloating = () => {
    if (window.innerWidth >= 1280) {
      setDesktopAiOpen((prev) => !prev);
    } else {
      setMobileAiOpen(true);
    }
  };

  const handleToggleMusic = () => {
    userToggledMusicRef.current = true;
    void ethnoMusicPlayer.toggle();
  };

  return (
    <div className="min-h-screen flex bg-[#FBF9F5] text-[#1C1917]">
      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          musicPlaying={musicState.isPlaying}
          musicVolume={musicState.volume}
          onToggleMusic={handleToggleMusic}
          onChangeMusicVolume={(vol) => ethnoMusicPlayer.setVolume(vol)}
          onOpenAiMobile={() => setMobileAiOpen(true)}
        />

        <main className="flex-1">
          <HeroSection
            readCount={progress.readCount}
            totalCount={progress.totalCount}
            credits={PROJECT_CREDITS}
            onOpenAiMobile={() => setMobileAiOpen(true)}
          />

          <YrymExplorer
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            filteredItems={filteredItems}
            readIds={readIds}
            onSelectCategory={setSelectedCategory}
            onSearchChange={setSearchQuery}
            onOpenItem={handleOpenItem}
          />

          <DailyWisdomAndScenarios onOpenItem={handleOpenItem} />

          <FactsAndVideosSection onAskAiTopic={handleAskAiTopic} />

          <QuizSection credits={PROJECT_CREDITS} />
        </main>

        <footer className="border-t border-stone-200 bg-[#F3EFE6]/60 py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-stone-600">
            <p className="font-serif text-[#1C1917] font-medium">
              «Қазақтың тұрмыстық ырым-тыйымдары» · {PROJECT_CREDITS.schoolName}
            </p>
            <div className="flex items-center gap-4">
              <a href="#top" className="hover:text-[#1D4E6E] transition-colors">
                Жоғарыға
              </a>
              <span aria-hidden="true">·</span>
              <a href="#sections" className="hover:text-[#1D4E6E] transition-colors">
                Бөлімдер
              </a>
              <span aria-hidden="true">·</span>
              <a href="#quiz" className="hover:text-[#1D4E6E] transition-colors">
                Білім тесті
              </a>
            </div>
          </div>
        </footer>
      </div>

      {/* Right-Edge AI Assistant */}
      <AiAssistantPanel
        desktopOpen={desktopAiOpen}
        mobileOpen={mobileAiOpen}
        externalPrompt={aiExternalPrompt}
        onToggleDesktop={handleToggleAiFromFloating}
        onCloseMobile={() => setMobileAiOpen(false)}
      />

      {/* Animated Kazakh Ata Audio Guide */}
      <AtaGuideWidget />

      {/* Deep-Reading Modal */}
      <YrymDetailModal
        item={activeItem}
        category={activeCategory}
        isRead={activeItem ? readIds.includes(activeItem.id) : false}
        hasPrev={activeIndex > 0}
        hasNext={activeIndex >= 0 && activeIndex < filteredItems.length - 1}
        onClose={() => setActiveItem(null)}
        onToggleRead={handleToggleRead}
        onPrev={() => {
          if (activeIndex > 0) {
            setActiveItem(filteredItems[activeIndex - 1]);
          }
        }}
        onNext={() => {
          if (activeIndex >= 0 && activeIndex < filteredItems.length - 1) {
            setActiveItem(filteredItems[activeIndex + 1]);
          }
        }}
        onAskAi={handleAskAiAboutItem}
      />
    </div>
  );
}
