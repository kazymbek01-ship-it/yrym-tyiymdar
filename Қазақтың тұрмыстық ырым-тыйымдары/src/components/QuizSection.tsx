import React, { useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Printer,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { QUIZ_QUESTIONS, YRYM_CATEGORIES } from "../data/yrymData";
import {
  checkSingleQuestionAnswer,
  evaluateQuizResult,
} from "../utils/studyLogic";
import { KazakhOrnamentDivider } from "./KazakhOrnaments";
import type { ProjectCredits } from "./HeroSection";

interface QuizSectionProps {
  credits: ProjectCredits;
}

export function QuizSection({ credits }: QuizSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>(
    {}
  );
  const [revealedQuestions, setRevealedQuestions] = useState<
    Record<string, boolean>
  >({});
  const [submitted, setSubmitted] = useState(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIndex];
  const currentSelected = selectedAnswers[currentQuestion.id];
  const hasSelectedCurrent = typeof currentSelected === "number";
  const isCurrentRevealed = Boolean(revealedQuestions[currentQuestion.id]);
  const currentCheck = isCurrentRevealed
    ? checkSingleQuestionAnswer(currentQuestion, currentSelected)
    : null;

  const answeredCount = Object.keys(selectedAnswers).length;
  const evaluation = submitted
    ? evaluateQuizResult(QUIZ_QUESTIONS, selectedAnswers)
    : null;

  const getCategoryTitle = (categoryId: string) =>
    YRYM_CATEGORIES.find((c) => c.id === categoryId)?.title ?? "";

  const handleSelectOption = (optionIndex: number) => {
    if (submitted || isCurrentRevealed) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  // Pressing "Келесі" first reveals the correct answer immediately, then advances!
  const handleNextOrReveal = () => {
    if (!hasSelectedCurrent) return;

    if (!isCurrentRevealed) {
      setRevealedQuestions((prev) => ({
        ...prev,
        [currentQuestion.id]: true,
      }));
      return;
    }

    if (currentIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setSubmitted(true);
    }
  };

  const handleRestart = () => {
    setSelectedAnswers({});
    setRevealedQuestions({});
    setCurrentIndex(0);
    setSubmitted(false);
  };

  return (
    <section
      id="quiz"
      className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto"
    >
      <KazakhOrnamentDivider className="mb-10" />

      <div className="rounded-2xl border border-stone-300 bg-[#F3EFE6] p-6 sm:p-10">
        <div className="max-w-2xl no-print">
          <div className="text-xs font-medium text-[#9A5B13]">
            Қорытынды бекіту бөлімі
          </div>
          <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#1C1917] headline-balance">
            Білімді тексеру тесті
          </h2>
          <p className="mt-2 text-sm sm:text-base text-stone-700 leading-relaxed">
            Жауапты таңдап, «Келесі» батырмасын басқанда дұрыс жауабы мен
            түсіндірмесі бірден көрсетіледі.
          </p>
        </div>

        {!submitted ? (
          <div className="mt-8 bg-white rounded-xl border border-stone-200 p-5 sm:p-8">
            {/* Progress Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div className="text-xs font-medium text-stone-500">
                <span>{getCategoryTitle(currentQuestion.categoryId)}</span>
              </div>
              <div className="text-sm font-semibold text-[#1D4E6E] tabular-nums">
                Сұрақ {currentIndex + 1} / {QUIZ_QUESTIONS.length}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4 h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
              <div
                className="h-full bg-[#1D4E6E] transition-all duration-300"
                style={{
                  width: `${Math.round(((currentIndex + 1) / QUIZ_QUESTIONS.length) * 100)}%`,
                }}
              />
            </div>

            {/* Question Text */}
            <h3 className="mt-6 font-serif text-xl sm:text-2xl font-bold text-[#1C1917] leading-snug">
              {currentQuestion.question}
            </h3>

            {/* Options */}
            <div
              className="mt-5 space-y-3"
              role="radiogroup"
              aria-label={currentQuestion.question}
            >
              {currentQuestion.options.map((option, idx) => {
                const isSelected = currentSelected === idx;
                const isCorrectOption = idx === currentQuestion.correctIndex;
                const letter = ["А", "Ә", "Б", "В"][idx] ?? String(idx + 1);

                let cardStyle =
                  "border-stone-200 bg-white hover:bg-[#FBF9F5] text-stone-800";
                let badgeStyle = "bg-[#F3EFE6] text-stone-700";

                if (isCurrentRevealed) {
                  if (isCorrectOption) {
                    cardStyle =
                      "border-emerald-700 bg-emerald-50 text-emerald-950 font-medium";
                    badgeStyle = "bg-emerald-700 text-white";
                  } else if (isSelected && !isCorrectOption) {
                    cardStyle =
                      "border-[#8C3B22] bg-[#8C3B22]/10 text-[#8C3B22]";
                    badgeStyle = "bg-[#8C3B22] text-white";
                  } else {
                    cardStyle = "border-stone-200 bg-stone-50 text-stone-500";
                  }
                } else if (isSelected) {
                  cardStyle =
                    "border-[#1D4E6E] bg-[#1D4E6E]/6 text-[#1C1917]";
                  badgeStyle = "bg-[#1D4E6E] text-[#FBF9F5]";
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isCurrentRevealed}
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left rounded-xl border p-4 transition-all duration-150 flex items-center justify-between gap-3.5 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4E6E] ${cardStyle}`}
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold shrink-0 mt-0.5 ${badgeStyle}`}
                      >
                        {letter}
                      </span>
                      <span className="text-sm sm:text-base leading-relaxed">
                        {option}
                      </span>
                    </div>

                    {isCurrentRevealed && isCorrectOption && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Дұрыс жауап</span>
                      </span>
                    )}
                    {isCurrentRevealed && isSelected && !isCorrectOption && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C3B22] shrink-0">
                        <XCircle className="w-4 h-4" />
                        <span className="hidden sm:inline">Қате</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Immediate Answer Explanation Box */}
            {currentCheck && (
              <div
                role="status"
                className={`mt-5 rounded-xl border p-4 animate-scale-in ${
                  currentCheck.isCorrect
                    ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                    : "bg-[#F3EFE6] border-[#8C3B22]/30 text-[#1C1917]"
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  {currentCheck.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span className="text-emerald-800">Жарайсың! Жауабың дұрыс.</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-[#8C3B22]" />
                      <span className="text-[#8C3B22]">
                        Дұрыс жауап: {currentQuestion.options[currentCheck.correctIndex]}
                      </span>
                    </>
                  )}
                </div>
                <p className="mt-1.5 text-sm text-stone-700 leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}

            {/* Question Navigation Dots & Next/Reveal CTA */}
            <div className="mt-6 pt-5 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 flex-wrap">
                {QUIZ_QUESTIONS.map((q, idx) => {
                  const isDone = typeof selectedAnswers[q.id] === "number";
                  const isRevealed = Boolean(revealedQuestions[q.id]);
                  const isCurrent = idx === currentIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      aria-label={`${idx + 1}-сұраққа өту`}
                      className={`w-8 h-8 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                        isCurrent
                          ? "bg-[#1D4E6E] text-[#FBF9F5]"
                          : isRevealed
                          ? selectedAnswers[q.id] === q.correctIndex
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                            : "bg-[#8C3B22]/15 text-[#8C3B22] border border-[#8C3B22]/30"
                          : isDone
                          ? "bg-[#9A5B13]/15 text-[#9A5B13] border border-[#9A5B13]/30"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  disabled={currentIndex === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 text-sm font-medium text-stone-700 hover:bg-[#F3EFE6] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Алдыңғы</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextOrReveal}
                  disabled={!hasSelectedCurrent}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[#FBF9F5] text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                    isCurrentRevealed && currentIndex === QUIZ_QUESTIONS.length - 1
                      ? "bg-[#9A5B13] hover:bg-[#7F490D]"
                      : "bg-[#1D4E6E] hover:bg-[#143850]"
                  }`}
                >
                  <span>
                    {!isCurrentRevealed
                      ? "Келесі (Жауапты тексеру)"
                      : currentIndex < QUIZ_QUESTIONS.length - 1
                      ? "Келесі сұрақ"
                      : `Қорытындыны көру (${answeredCount}/${QUIZ_QUESTIONS.length})`}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ) : evaluation ? (
          <div className="mt-8 space-y-6 animate-scale-in">
            {/* Printable Certificate & Result Summary Card */}
            <div className="bg-white rounded-xl border-2 border-[#9A5B13]/40 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#1D4E6E]/10 text-[#1D4E6E] flex items-center justify-center shrink-0">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[#9A5B13]">
                      Танымдық тест қорытындысы · {credits.schoolName}
                    </div>
                    <h3 className="mt-1 font-serif text-2xl font-bold text-[#1C1917]">
                      {evaluation.title}
                    </h3>
                    <p className="mt-1 text-sm text-stone-700">
                      Оқушы: <strong>{credits.studentName}</strong> · Жетекшісі:{" "}
                      <strong>{credits.supervisorName}</strong>
                    </p>
                    <p className="mt-2 text-sm sm:text-base text-stone-600 max-w-xl leading-relaxed">
                      {evaluation.feedback}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                  <div className="text-right">
                    <div className="font-serif text-3xl font-bold text-[#1D4E6E] tabular-nums">
                      {evaluation.correctCount} / {evaluation.totalQuestions}
                    </div>
                    <div className="text-xs text-stone-500 tabular-nums">
                      Дұрыс жауап ({evaluation.percentage}%)
                    </div>
                  </div>
                  <div className="flex items-center gap-2 no-print">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-[#F3EFE6] text-stone-800 text-sm font-medium transition-colors cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Басып шығару</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRestart}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1D4E6E] hover:bg-[#143850] text-[#FBF9F5] text-sm font-medium transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Қайта тапсыру</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Question Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {QUIZ_QUESTIONS.map((q, idx) => {
                const res = evaluation.resultsByQuestion[idx];
                const isCorrect = res?.isCorrect ?? false;
                const chosenText =
                  res && res.selectedIndex !== null
                    ? q.options[res.selectedIndex]
                    : "Жауап таңдалмады";
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-stone-200 bg-white p-5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-medium">
                      <span className="text-stone-500 tabular-nums">
                        Сұрақ {idx + 1}
                      </span>
                      {isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-emerald-800">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Дұрыс</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#8C3B22]">
                          <XCircle className="w-4 h-4" />
                          <span>Қате</span>
                        </span>
                      )}
                    </div>

                    <h4 className="mt-2 font-serif text-base font-bold text-[#1C1917]">
                      {q.question}
                    </h4>

                    {!isCorrect && (
                      <p className="mt-2 text-xs text-[#8C3B22]">
                        Сіздің жауабыңыз: {chosenText}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs font-medium text-emerald-900">
                      Дұрыс жауап: {q.options[q.correctIndex]}
                    </p>

                    <p className="mt-3 pt-3 border-t border-stone-100 text-xs text-stone-600 leading-relaxed">
                      {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
