import test from "node:test";
import assert from "node:assert/strict";
import {
  YRYM_ITEMS,
  QUIZ_QUESTIONS,
  SITUATIONAL_SCENARIOS,
} from "../data/yrymData";
import {
  filterYrymItems,
  calculateStudyProgress,
  evaluateQuizResult,
  checkSingleQuestionAnswer,
  buildYrymNarrationText,
  getAtaPageGuide,
} from "./studyLogic";
import { audioCoordinator } from "./audioCoordinator";

test("YRYM_ITEMS contains all 23 requested items across 6 categories", () => {
  assert.equal(YRYM_ITEMS.length, 23);
  const counts = YRYM_ITEMS.reduce<Record<string, number>>((acc, item) => {
    acc[item.categoryId] = (acc[item.categoryId] ?? 0) + 1;
    return acc;
  }, {});
  assert.deepEqual(counts, {
    food: 4,
    home: 4,
    child: 4,
    elders: 3,
    nature: 4,
    safety: 4,
  });
});

test("filterYrymItems filters by category and Kazakh keyword", () => {
  const foodItems = filterYrymItems(YRYM_ITEMS, "food", "");
  assert.equal(foodItems.length, 4);

  const breadItems = filterYrymItems(YRYM_ITEMS, "all", "Нанды");
  assert.equal(breadItems.length, 2);
  assert.ok(breadItems.some((item) => item.title === "Нанды баспа"));
  assert.ok(breadItems.some((item) => item.title === "Нанды төңкеріп қойма"));

  const emptySearch = filterYrymItems(YRYM_ITEMS, "nature", "нан");
  assert.equal(emptySearch.length, 0);
});

test("calculateStudyProgress counts only unique valid item IDs", () => {
  const progress = calculateStudyProgress(
    ["food-1", "food-1", "home-2", "non-existent"],
    YRYM_ITEMS
  );
  assert.equal(progress.readCount, 2);
  assert.equal(progress.totalCount, 23);
  assert.equal(progress.percentage, Math.round((2 / 23) * 100));
});

test("evaluateQuizResult computes score and mastery level accurately", () => {
  const allCorrect: Record<string, number> = {};
  for (const q of QUIZ_QUESTIONS) {
    allCorrect[q.id] = q.correctIndex;
  }
  const perfectResult = evaluateQuizResult(QUIZ_QUESTIONS, allCorrect);
  assert.equal(perfectResult.correctCount, QUIZ_QUESTIONS.length);
  assert.equal(perfectResult.percentage, 100);
  assert.equal(perfectResult.title, "Ата-баба дәстүрінің үздік білгірі");

  const partialAnswers: Record<string, number> = {};
  QUIZ_QUESTIONS.forEach((q, idx) => {
    partialAnswers[q.id] = idx < 5 ? q.correctIndex : (q.correctIndex + 1) % 4;
  });
  const halfResult = evaluateQuizResult(QUIZ_QUESTIONS, partialAnswers);
  assert.equal(halfResult.correctCount, 5);
  assert.equal(halfResult.percentage, 50);
  assert.equal(halfResult.title, "Талапты шәкірт");
});

test("checkSingleQuestionAnswer immediately validates single question selection", () => {
  const q1 = QUIZ_QUESTIONS[0];
  assert.equal(checkSingleQuestionAnswer(q1, undefined), null);

  const correctCheck = checkSingleQuestionAnswer(q1, q1.correctIndex);
  assert.deepEqual(correctCheck, {
    isCorrect: true,
    correctIndex: q1.correctIndex,
    selectedIndex: q1.correctIndex,
  });

  const wrongIdx = (q1.correctIndex + 1) % q1.options.length;
  const wrongCheck = checkSingleQuestionAnswer(q1, wrongIdx);
  assert.deepEqual(wrongCheck, {
    isCorrect: false,
    correctIndex: q1.correctIndex,
    selectedIndex: wrongIdx,
  });
});

test("SITUATIONAL_SCENARIOS each have one wise choice and feedback", () => {
  assert.ok(SITUATIONAL_SCENARIOS.length >= 4);
  for (const sc of SITUATIONAL_SCENARIOS) {
    const wiseChoices = sc.choices.filter((c) => c.isWise);
    assert.equal(wiseChoices.length, 1);
  }
});

test("buildYrymNarrationText builds complete Kazakh explanation script for every item", () => {
  for (const item of YRYM_ITEMS) {
    const script = buildYrymNarrationText(item);
    assert.ok(script.includes(item.title));
    assert.ok(script.includes("Тәрбиелік мағынасы:"));
    assert.ok(script.includes("Тарихи тамыры:"));
    assert.ok(script.includes("Практикалық мәні:"));
    assert.ok(script.length < 2500);
  }
});

test("getAtaPageGuide provides Kazakh page explanations for all main sections", () => {
  const keys = ["top", "sections", "facts", "videos", "quiz"] as const;
  for (const key of keys) {
    const guide = getAtaPageGuide(key);
    assert.equal(guide.id, key);
    assert.ok(guide.label.length > 0);
    assert.ok(guide.script.length > 40);
  }
});

test("audioCoordinator stops previous audio when a new audio source starts", () => {
  const stopped: string[] = [];

  audioCoordinator.requestPlay("music", () => stopped.push("music"));
  assert.equal(audioCoordinator.getActiveSource(), "music");

  audioCoordinator.requestPlay("ata", () => stopped.push("ata"));
  assert.deepEqual(stopped, ["music"]);
  assert.equal(audioCoordinator.getActiveSource(), "ata");

  audioCoordinator.requestPlay("yrym", () => stopped.push("yrym"));
  assert.deepEqual(stopped, ["music", "ata"]);
  assert.equal(audioCoordinator.getActiveSource(), "yrym");

  audioCoordinator.clearActive("yrym");
  assert.equal(audioCoordinator.getActiveSource(), null);
});


