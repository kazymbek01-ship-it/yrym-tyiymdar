import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  RefreshCw,
  XCircle,
} from "lucide-react";
import {
  SITUATIONAL_SCENARIOS,
  YRYM_ITEMS,
  type YrymItem,
} from "../data/yrymData";
import { KazakhOrnamentDivider } from "./KazakhOrnaments";

interface DailyWisdomAndScenariosProps {
  onOpenItem: (item: YrymItem) => void;
}

export function DailyWisdomAndScenarios({
  onOpenItem,
}: DailyWisdomAndScenariosProps) {
  const [wisdomIndex, setWisdomIndex] = useState(0);
  const [selectedChoices, setSelectedChoices] = useState<Record<string, number>>(
    {}
  );

  const featuredItem = YRYM_ITEMS[wisdomIndex % YRYM_ITEMS.length];

  const handleNextWisdom = () => {
    setWisdomIndex((prev) => (prev + 5) % YRYM_ITEMS.length);
  };

  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto">
      <KazakhOrnamentDivider className="mb-10" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Күннің тағылымы (Featured Wisdom + Proverb) */}
        <div className="lg:col-span-5 rounded-2xl bg-[#1D4E6E] text-[#FBF9F5] border border-[#143850] p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-[#F5D79A]">
              <span className="font-medium">Күннің тағылымы</span>
              <button
                type="button"
                onClick={handleNextWisdom}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[#FBF9F5] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Басқа тағылым</span>
              </button>
            </div>

            <h3 className="mt-4 font-serif text-2xl font-bold text-white">
              «{featuredItem.title}»
            </h3>

            <p className="mt-2.5 text-sm text-[#E4ECF2] leading-relaxed">
              {featuredItem.educationalMeaning}
            </p>

            <div className="mt-5 pt-4 border-t border-white/15">
              <div className="text-[11px] uppercase tracking-wider text-[#F5D79A]">
                Халық даналығы
              </div>
              <p className="mt-1 font-serif italic text-base text-[#F5E6CC]">
                {featuredItem.proverb}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => onOpenItem(featuredItem)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#9A5B13] hover:bg-[#7F490D] text-white text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Толық мағынасын ашу</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Өмірлік жағдаяттар тренажері (Real-Life School Scenarios) */}
        <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white p-6 sm:p-7">
          <div className="flex items-center gap-2 text-xs font-medium text-[#9A5B13]">
            <Compass className="w-4 h-4" />
            <span>Өмірлік жағдаяттар тренажері</span>
          </div>
          <h3 className="mt-1.5 font-serif text-xl sm:text-2xl font-bold text-[#1C1917]">
            Сен бұл жағдайда не істер едің?
          </h3>
          <p className="mt-1 text-sm text-stone-600">
            Мектеп пен күнделікті өмірдегі жағдаяттарда ата-баба тыйымына сай дұрыс
            шешімді таңдап көр.
          </p>

          <div className="mt-5 space-y-4">
            {SITUATIONAL_SCENARIOS.map((sc, sIdx) => {
              const pickedIdx = selectedChoices[sc.id];
              const hasPicked = typeof pickedIdx === "number";
              const pickedChoice = hasPicked ? sc.choices[pickedIdx] : null;

              return (
                <div
                  key={sc.id}
                  className="rounded-xl border border-stone-200 bg-[#FBF9F5] p-4 transition-all duration-200"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500 mb-1.5">
                    <span className="font-semibold text-[#9A5B13] tabular-nums">
                      Жағдаят {sIdx + 1}
                    </span>
                    <span>Тыйым: «{sc.relatedYrymTitle}»</span>
                  </div>
                  <p className="text-sm font-medium text-[#1C1917] leading-relaxed">
                    {sc.situation}
                  </p>

                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {sc.choices.map((choice, cIdx) => {
                      const isChosen = pickedIdx === cIdx;
                      return (
                        <button
                          key={cIdx}
                          type="button"
                          onClick={() =>
                            setSelectedChoices((prev) => ({
                              ...prev,
                              [sc.id]: cIdx,
                            }))
                          }
                          className={`text-left text-xs leading-relaxed p-3 rounded-lg border transition-all duration-150 cursor-pointer ${
                            isChosen
                              ? choice.isWise
                                ? "border-emerald-700 bg-emerald-50 text-emerald-950 font-medium"
                                : "border-[#8C3B22] bg-[#8C3B22]/10 text-[#8C3B22]"
                              : "border-stone-200 bg-white hover:bg-[#F3EFE6] text-stone-700"
                          }`}
                        >
                          {choice.label}
                        </button>
                      );
                    })}
                  </div>

                  {pickedChoice && (
                    <div
                      className={`mt-3 rounded-lg p-3 text-xs leading-relaxed flex items-start gap-2 animate-scale-in ${
                        pickedChoice.isWise
                          ? "bg-emerald-50 border border-emerald-200 text-emerald-900"
                          : "bg-[#8C3B22]/8 border border-[#8C3B22]/25 text-[#8C3B22]"
                      }`}
                    >
                      {pickedChoice.isWise ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#8C3B22]" />
                      )}
                      <span>{pickedChoice.feedback}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
