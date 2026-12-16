import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Search, X } from "lucide-react";
import {
  YRYM_CATEGORIES,
  type CategoryId,
  type YrymItem,
} from "../data/yrymData";
import type { FilterCategory } from "../utils/studyLogic";
import {
  KazakhEldersOrnamentCard,
  KazakhOrnamentDivider,
  ShanyrakLogo,
} from "./KazakhOrnaments";

interface YrymExplorerProps {
  selectedCategory: FilterCategory;
  searchQuery: string;
  filteredItems: YrymItem[];
  readIds: string[];
  onSelectCategory: (category: FilterCategory) => void;
  onSearchChange: (query: string) => void;
  onOpenItem: (item: YrymItem) => void;
}

const CATEGORY_TAB_LABELS: Array<{ id: FilterCategory; label: string }> = [
  { id: "all", label: "Барлығы (23)" },
  { id: "food", label: "01. Ас пен дастарқан" },
  { id: "home", label: "02. Үй мен тұрмыс" },
  { id: "child", label: "03. Бала тәрбиесі" },
  { id: "elders", label: "04. Үлкенді құрметтеу" },
  { id: "nature", label: "05. Табиғат" },
  { id: "safety", label: "06. Қауіпсіздік" },
];

export function YrymExplorer({
  selectedCategory,
  searchQuery,
  filteredItems,
  readIds,
  onSelectCategory,
  onSearchChange,
  onOpenItem,
}: YrymExplorerProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const readSet = new Set(readIds);

  const visibleCategories = YRYM_CATEGORIES.filter((cat) => {
    if (selectedCategory !== "all" && cat.id !== selectedCategory) {
      return false;
    }
    return filteredItems.some((item) => item.categoryId === cat.id);
  });

  const handleImageError = (catId: CategoryId) => {
    setFailedImages((prev) => ({ ...prev, [catId]: true }));
  };

  return (
    <section
      id="sections"
      className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto"
    >
      {/* Section Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-[#9A5B13]">
            Алты негізгі тақырыптық бөлім
          </div>
          <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] headline-balance">
            Ырым-тыйымдар жинағы және мағынасын ашу
          </h2>
          <p className="mt-2 text-sm sm:text-base text-stone-600 leading-relaxed">
            Кез келген ырымды басып, оның тәрбиелік, тарихи, практикалық мағынасы мен
            мектеп өміріндегі нақты мысалын оқып шығыңыз.
          </p>
        </div>

        {/* Accessible Search Field */}
        <div className="w-full md:w-72 shrink-0">
          <label
            htmlFor="yrym-search-input"
            className="block text-xs font-medium text-stone-600 mb-1.5"
          >
            Ырым немесе кілт сөз бойынша іздеу
          </label>
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-stone-400 absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="yrym-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Мысалы: нан, бесік, бұлақ..."
              className="w-full pl-9 pr-9 py-2.5 rounded-lg border border-stone-300 bg-white text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#1D4E6E] focus:border-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Іздеуді тазалау"
                className="absolute right-2.5 p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Ырым-тыйым бөлімдері"
        className="mt-6 flex flex-wrap items-center gap-1 p-1.5 rounded-xl bg-[#F3EFE6] border border-stone-200"
      >
        {CATEGORY_TAB_LABELS.map((tab) => {
          const isActive = selectedCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(tab.id)}
              className={`px-2.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? "bg-[#1D4E6E] text-[#FBF9F5] shadow-xs"
                  : "text-stone-700 hover:bg-white/70 hover:text-[#1C1917]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Empty Search State */}
      {visibleCategories.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-stone-200 bg-[#F3EFE6]/60 p-10 text-center">
          <p className="font-serif text-lg font-semibold text-[#1C1917]">
            «{searchQuery}» сұранысы бойынша ырым-тыйым табылмады
          </p>
          <p className="mt-1.5 text-sm text-stone-600">
            Басқа кілт сөз енгізіп көріңіз немесе барлық бөлімдерді ашыңыз.
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory("all");
              onSearchChange("");
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-[#1D4E6E] text-[#FBF9F5] text-sm font-medium hover:bg-[#143850] transition-colors cursor-pointer"
          >
            Барлығын көрсету
          </button>
        </div>
      ) : (
        <div className="mt-10 space-y-14">
          {visibleCategories.map((category, idx) => {
            const itemsInCategory = filteredItems.filter(
              (item) => item.categoryId === category.id
            );

            return (
              <div key={category.id} id={`cat-${category.id}`}>
                {idx > 0 && <KazakhOrnamentDivider className="mb-10" />}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Left Editorial Column with Category Info + Ethno Photo */}
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#9A5B13]">
                      <span>{category.orderNumber}-бөлім</span>
                      <span aria-hidden="true">·</span>
                      <span>{itemsInCategory.length} тыйым</span>
                    </div>

                    <h3 className="mt-1.5 font-serif text-2xl font-bold text-[#1C1917] headline-balance">
                      {category.title}
                    </h3>

                    <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                      {category.description}
                    </p>

                    <figure className="mt-5">
                      {category.imageUrl && !failedImages[category.id] ? (
                        <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-stone-200 bg-stone-100">
                          <img
                            src={category.imageUrl}
                            alt={category.imageAlt || category.title}
                            referrerPolicy="no-referrer"
                            onError={() => handleImageError(category.id)}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : category.id === "elders" ? (
                        <KazakhEldersOrnamentCard />
                      ) : (
                        <div className="aspect-[4/3] w-full rounded-xl border border-stone-200 bg-[#F3EFE6] flex flex-col items-center justify-center p-6 text-center">
                          <ShanyrakLogo className="w-16 h-16 text-[#1D4E6E]/60" />
                          <span className="mt-3 font-serif text-base text-stone-700">
                            {category.title}
                          </span>
                        </div>
                      )}
                      {category.imageCaption && (
                        <figcaption className="mt-2 text-xs font-serif italic text-stone-500">
                          {category.imageCaption}
                        </figcaption>
                      )}
                    </figure>
                  </div>

                  {/* Right Column: Interactive Cards for Every Yrym */}
                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {itemsInCategory.map((item, itemIdx) => {
                      const isRead = readSet.has(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onOpenItem(item)}
                          className="group text-left rounded-xl border border-stone-200 bg-white hover:bg-[#F3EFE6]/70 hover:border-[#1D4E6E]/40 hover:-translate-y-1 hover:shadow-sm p-5 transition-all duration-200 flex flex-col justify-between min-h-[190px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4E6E]"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                              <span className="tabular-nums font-medium text-[#9A5B13]">
                                {category.orderNumber}.{itemIdx + 1}
                              </span>
                              {isRead ? (
                                <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Оқылды</span>
                                </span>
                              ) : (
                                <span>{category.subtitle}</span>
                              )}
                            </div>

                            <h4 className="mt-2.5 font-serif text-lg font-bold text-[#1C1917] group-hover:text-[#1D4E6E] transition-colors">
                              {item.title}
                            </h4>

                            <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                              {item.shortMeaning}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-medium text-[#1D4E6E]">
                            <span>Мағынасын толық оқу</span>
                            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
