import React, { useState } from "react";
import { Menu, Music, Volume2, VolumeX, X } from "lucide-react";

interface HeaderProps {
  musicPlaying: boolean;
  musicVolume: number;
  onToggleMusic: () => void;
  onChangeMusicVolume: (volume: number) => void;
  onOpenAiMobile: () => void;
}

export function Header({
  musicPlaying,
  musicVolume,
  onToggleMusic,
  onChangeMusicVolume,
  onOpenAiMobile,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-stone-200/90">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-6">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4E6E] rounded"
        >
          Қазақ ырым-тыйымдары
        </a>

        {/* Zone 2: Concise single-line nav links */}
        <nav
          aria-label="Негізгі мәзір"
          className="hidden md:flex items-center gap-5 text-sm font-medium text-stone-600"
        >
          <a
            href="#sections"
            className="hover:text-[#1D4E6E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Бөлімдер
          </a>
          <a
            href="#facts"
            className="hover:text-[#1D4E6E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Қызықты деректер
          </a>
          <a
            href="#videos"
            className="hover:text-[#1D4E6E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Видеолар
          </a>
          <a
            href="#quiz"
            className="hover:text-[#1D4E6E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Білім тесті
          </a>
          <button
            type="button"
            onClick={onOpenAiMobile}
            className="xl:hidden hover:text-[#1D4E6E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            ИИ Көмекші
          </button>
        </nav>

        {/* Zone 3: Background Ethno Music Toggle + Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1.5 rounded-lg border border-stone-300 bg-[#F3EFE6] px-2.5 py-1.5">
            <button
              type="button"
              data-music-toggle="true"
              onClick={onToggleMusic}
              aria-pressed={musicPlaying}
              aria-label={
                musicPlaying
                  ? "«Көңіл толқыны» күйін тоқтату"
                  : "«Көңіл толқыны» күйін қосу"
              }
              title="Секен Тұрысбеков — «Көңіл толқыны»"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1917] hover:text-[#1D4E6E] whitespace-nowrap cursor-pointer"
            >
              {musicPlaying ? (
                <Volume2 className="w-4 h-4 text-[#9A5B13]" />
              ) : (
                <Music className="w-4 h-4 text-stone-500" />
              )}
              <span className="hidden sm:inline">
                {musicPlaying ? "Көңіл толқыны" : "Күй: Көңіл толқыны"}
              </span>
            </button>

            {musicPlaying && (
              <div className="hidden lg:flex items-center gap-1.5 pl-1.5 border-l border-stone-300">
                <input
                  type="range"
                  min={0}
                  max={0.6}
                  step={0.02}
                  value={musicVolume}
                  onChange={(e) => onChangeMusicVolume(Number(e.target.value))}
                  aria-label="Фондық әуен дыбыс деңгейі"
                  className="w-14 accent-[#9A5B13] cursor-pointer"
                />
                {musicVolume === 0 && (
                  <VolumeX className="w-3.5 h-3.5 text-stone-500" />
                )}
              </div>
            )}
          </div>

          <a
            href="#quiz"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-[#FBF9F5] bg-[#1D4E6E] hover:bg-[#143850] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4E6E] focus-visible:ring-offset-2"
          >
            Тест тапсыру
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Мәзірді жабу" : "Мәзірді ашу"}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Nav */}
      {mobileMenuOpen && (
        <nav
          aria-label="Мобильді мәзір"
          className="md:hidden border-t border-stone-200 bg-[#FBF9F5] px-4 py-3 flex flex-col gap-1"
        >
          <a
            href="#sections"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 px-3 rounded-lg text-sm font-medium text-stone-700 hover:bg-[#F3EFE6]"
          >
            Бөлімдер
          </a>
          <a
            href="#facts"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 px-3 rounded-lg text-sm font-medium text-stone-700 hover:bg-[#F3EFE6]"
          >
            Қызықты деректер
          </a>
          <a
            href="#videos"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 px-3 rounded-lg text-sm font-medium text-stone-700 hover:bg-[#F3EFE6]"
          >
            Видеолар
          </a>
          <a
            href="#quiz"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 px-3 rounded-lg text-sm font-medium text-stone-700 hover:bg-[#F3EFE6]"
          >
            Білім тесті
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAiMobile();
            }}
            className="text-left py-2.5 px-3 rounded-lg text-sm font-medium text-[#1D4E6E] hover:bg-[#F3EFE6] cursor-pointer"
          >
            ИИ Көмекшіні ашу
          </button>
        </nav>
      )}
    </header>
  );
}
