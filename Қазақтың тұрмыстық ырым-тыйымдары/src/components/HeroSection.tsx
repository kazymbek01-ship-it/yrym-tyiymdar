import React, { useState } from "react";
import { ArrowDown, BookOpen, GraduationCap, Sparkles, UserCheck } from "lucide-react";
import { HERO_IMAGE } from "../data/yrymData";
import { ShanyrakLogo } from "./KazakhOrnaments";

export interface ProjectCredits {
  schoolName: string;
  supervisorName: string;
  studentName: string;
}

interface HeroSectionProps {
  readCount: number;
  totalCount: number;
  credits: ProjectCredits;
  onOpenAiMobile: () => void;
}

export function HeroSection({
  readCount,
  totalCount,
  credits,
  onOpenAiMobile,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="top"
      className="pt-4 sm:pt-5 pb-8 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto"
    >
      {/* Top School Name & Project Author Strip */}
      <div className="mb-4 rounded-xl border border-stone-200 bg-[#F3EFE6] px-4 py-3 sm:px-5 animate-fade-up">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs sm:text-sm text-stone-700">
          <div className="inline-flex items-center gap-2 font-serif font-semibold text-[#1D4E6E]">
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>{credits.schoolName}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <div className="inline-flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-[#9A5B13] shrink-0" />
              <span className="text-stone-500">Жетекшісі:</span>
              <span className="font-medium text-[#1C1917]">
                {credits.supervisorName}
              </span>
            </div>
            <span aria-hidden="true" className="hidden sm:inline text-stone-400">
              ·
            </span>
            <div>
              <span className="text-stone-500">Оқушы: </span>
              <span className="font-medium text-[#1C1917]">
                {credits.studentName}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Large Ethno Hero Card with Full-Bleed Kazakh Cultural Photography */}
      <div className="relative w-full rounded-2xl overflow-hidden border border-stone-300/80 bg-[#1C1917] min-h-[440px] sm:min-h-[500px] flex items-end animate-fade-up-delay-1">
        {!imgError ? (
          <img
            src={HERO_IMAGE.url}
            alt={HERO_IMAGE.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#1D4E6E] via-[#143850] to-[#1C1917] flex items-center justify-center">
            <ShanyrakLogo className="w-28 h-28 text-[#E7C896]/40 animate-shanyrak-breathe" />
          </div>
        )}

        {/* Measured Contrast Scrim */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-stone-950/92 via-stone-950/68 to-stone-950/45"
          aria-hidden="true"
        />

        {/* Hero Text Content */}
        <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm font-medium text-[#F5D79A] tracking-wide mb-3">
              <span>Мектеп оқушыларына арналған танымдық портал</span>
              <span aria-hidden="true">·</span>
              <span>Қазақ этнопедагогикасы</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#FBF9F5] leading-[1.15] headline-balance">
              Қазақтың тұрмыстық ырым-тыйымдары
            </h1>

            <p className="mt-4 text-base sm:text-lg text-stone-200 leading-relaxed max-w-2xl">
              Сайттың мақсаты — қазақ халқының тұрмысында қалыптасқан ырым-тыйымдарды
              таныстырып, олардың тәрбиелік, тарихи және практикалық мағынасын түсіндіру.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href="#sections"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#9A5B13] hover:bg-[#7F490D] text-[#FBF9F5] font-medium text-sm sm:text-base transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C896]"
              >
                <BookOpen className="w-4 h-4" />
                <span>Ырымдарды оқу</span>
                <ArrowDown className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={onOpenAiMobile}
                className="xl:hidden inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-stone-900/75 hover:bg-stone-900 text-[#FBF9F5] border border-stone-400/40 font-medium text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#E7C896]" />
                <span>ИИ көмекшіден сұрау</span>
              </button>
            </div>
          </div>

          {/* Author & Supervisor Attribution Card on First Page */}
          <div className="rounded-xl bg-stone-950/75 backdrop-blur-sm border border-stone-400/25 p-4 sm:p-5 text-stone-100 max-w-xs w-full shrink-0">
            <div className="text-[11px] uppercase tracking-wider text-[#F5D79A] font-medium">
              Ғылыми-танымдық жоба авторлары
            </div>
            <dl className="mt-2.5 space-y-2 text-xs sm:text-sm">
              <div>
                <dt className="text-stone-400">Білім ордасы</dt>
                <dd className="font-medium text-white">{credits.schoolName}</dd>
              </div>
              <div>
                <dt className="text-stone-400">Жетекшісі</dt>
                <dd className="font-medium text-white">{credits.supervisorName}</dd>
              </div>
              <div>
                <dt className="text-stone-400">Орындаған оқушы</dt>
                <dd className="font-medium text-white">{credits.studentName}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* 3-Pillar Educational Mission & Progress Strip (Below Hero Split) */}
      <div
        id="purpose"
        className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4 bg-[#F3EFE6] border border-stone-200 rounded-xl p-5 sm:p-6 animate-fade-up-delay-2"
      >
        <div className="md:border-r md:border-stone-300/80 md:pr-4">
          <div className="text-xs font-medium text-[#9A5B13]">01 · Тәрбиелік мағынасы</div>
          <p className="mt-1.5 text-sm text-stone-700 leading-relaxed">
            Әдептілікке, үлкенге құрмет көрсетуге, мейірім мен жауапкершілікке баулиды.
          </p>
        </div>

        <div className="md:border-r md:border-stone-300/80 md:pr-4">
          <div className="text-xs font-medium text-[#9A5B13]">02 · Тарихи тамыры</div>
          <p className="mt-1.5 text-sm text-stone-700 leading-relaxed">
            Көшпелі өмір салты мен ата-баба дүниетанымынан туған өмірлік қағидаларды ашады.
          </p>
        </div>

        <div className="md:border-r md:border-stone-300/80 md:pr-4">
          <div className="text-xs font-medium text-[#9A5B13]">03 · Практикалық мәні</div>
          <p className="mt-1.5 text-sm text-stone-700 leading-relaxed">
            Күнделікті тазалық, денсаулық сақтау, қауіпсіздік және табиғатты қорғау ережесі.
          </p>
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-[#1D4E6E]">Оқу үлгерімі</div>
            <div className="mt-1 text-2xl font-serif font-bold text-[#1C1917] tabular-nums">
              {readCount} / {totalCount}
            </div>
            <p className="text-xs text-stone-600 mt-0.5">
              ырым-тыйым мағынасы ашып оқылды
            </p>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-stone-300/70 overflow-hidden">
            <div
              className="h-full bg-[#1D4E6E] transition-all duration-300"
              style={{
                width: `${totalCount === 0 ? 0 : Math.round((readCount / totalCount) * 100)}%`,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
