import type { CategoryId, QuizQuestion, YrymItem } from "../data/yrymData";

export type FilterCategory = "all" | CategoryId;

export interface QuizEvaluation {
  totalQuestions: number;
  correctCount: number;
  percentage: number;
  title: string;
  feedback: string;
  resultsByQuestion: Array<{
    questionId: string;
    selectedIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
  }>;
}

export interface StudyProgress {
  readCount: number;
  totalCount: number;
  percentage: number;
}

export function filterYrymItems(
  items: YrymItem[],
  category: FilterCategory,
  searchQuery: string
): YrymItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    const matchesCategory = category === "all" || item.categoryId === category;
    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      item.title,
      item.shortMeaning,
      item.educationalMeaning,
      item.historicalRoot,
      item.practicalMeaning,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function calculateStudyProgress(
  readIds: string[],
  allItems: YrymItem[]
): StudyProgress {
  const validIds = new Set(allItems.map((item) => item.id));
  const uniqueReadValid = new Set(readIds.filter((id) => validIds.has(id)));
  const totalCount = allItems.length;
  const readCount = uniqueReadValid.size;
  const percentage =
    totalCount === 0 ? 0 : Math.round((readCount / totalCount) * 100);

  return {
    readCount,
    totalCount,
    percentage,
  };
}

export function evaluateQuizResult(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number>
): QuizEvaluation {
  const totalQuestions = questions.length;
  let correctCount = 0;

  const resultsByQuestion = questions.map((q) => {
    const selected =
      typeof selectedAnswers[q.id] === "number" ? selectedAnswers[q.id] : null;
    const isCorrect = selected === q.correctIndex;
    if (isCorrect) {
      correctCount += 1;
    }
    return {
      questionId: q.id,
      selectedIndex: selected,
      correctIndex: q.correctIndex,
      isCorrect,
    };
  });

  const percentage =
    totalQuestions === 0 ? 0 : Math.round((correctCount / totalQuestions) * 100);

  let title = "Ізденуші оқушы";
  let feedback =
    "Ырым-тыйымдардың тәрбиелік мағынасын тағы бір мәрте оқып шықсаң, нәтижең бұдан да жоғары болады!";

  if (percentage >= 90) {
    title = "Ата-баба дәстүрінің үздік білгірі";
    feedback =
      "Керемет нәтиже! Сен қазақ халқының тұрмыстық ырым-тыйымдары мен олардың терең мағынасын өте жақсы меңгердің.";
  } else if (percentage >= 70) {
    title = "Зерделі оқушы";
    feedback =
      "Өте жақсы! Ырым-тыйымдардың басым бөлігін дұрыс түсініпсің. Қателескен сұрақтардың түсіндірмесін қарап шық.";
  } else if (percentage >= 50) {
    title = "Талапты шәкірт";
    feedback =
      "Жақсы бастама! Әр бөлімдегі ырымдардың тарихи және практикалық мағынасын ашып оқып, тестті қайта тапсырып көр.";
  }

  return {
    totalQuestions,
    correctCount,
    percentage,
    title,
    feedback,
    resultsByQuestion,
  };
}

export interface SingleQuestionCheck {
  isCorrect: boolean;
  correctIndex: number;
  selectedIndex: number;
}

export function checkSingleQuestionAnswer(
  question: QuizQuestion,
  selectedIndex: number | undefined
): SingleQuestionCheck | null {
  if (typeof selectedIndex !== "number") {
    return null;
  }
  return {
    isCorrect: selectedIndex === question.correctIndex,
    correctIndex: question.correctIndex,
    selectedIndex,
  };
}

export function buildYrymNarrationText(item: YrymItem): string {
  return [
    `«${item.title}».`,
    item.shortMeaning,
    `Тәрбиелік мағынасы: ${item.educationalMeaning}`,
    `Тарихи тамыры: ${item.historicalRoot}`,
    `Практикалық мәні: ${item.practicalMeaning}`,
    `Оқушыға мысал: ${item.studentExample}`,
  ].join(" ");
}

export type PageSectionKey =
  | "top"
  | "sections"
  | "facts"
  | "videos"
  | "quiz";

export interface AtaPageGuide {
  id: PageSectionKey;
  label: string;
  script: string;
}

export function getAtaPageGuide(sectionKey: PageSectionKey): AtaPageGuide {
  switch (sectionKey) {
    case "sections":
      return {
        id: "sections",
        label: "Ырым-тыйымдар бөлімі",
        script:
          "Балам, бұл бетте ата-бабамыздан жеткен жиырма үш тұрмыстық ырым-тыйым алты негізгі бөлімге топтастырылған: ас пен дастарқан, үй мен тұрмыс, бала тәрбиесі, үлкенді құрметтеу, табиғат және қауіпсіздік. Кез келген ырымды бассаң, оның терең тәрбиелік, тарихи және практикалық мағынасын қазақша дауыспен тыңдап, оқып біле аласың.",
      };
    case "facts":
      return {
        id: "facts",
        label: "Қызықты деректер бөлімі",
        script:
          "Мұнда халқымыздың ежелгі ырым-тыйымдары мен бүгінгі заманауи ғылымның үндестігі көрсетілген. Неліктен нанды баспау экологиямен байланысты екенін, қазақ бесігінің гигиеналық артықшылығы мен бұлақты ластамау заңының сырын осы қызықты деректерден табасың.",
      };
    case "videos":
      return {
        id: "videos",
        label: "Танымдық бейнематериалдар",
        script:
          "Бұл бөлімде қазақтың салт-дәстүрі мен ырым-тыйымдарын кеңінен түсіндіретін танымдық телебағдарламалар мен бейнесабақтар жинақталған. Оң жақтағы тізімнен өзіңе ұнаған бейнені таңдап көре аласың.",
      };
    case "quiz":
      return {
        id: "quiz",
        label: "Білімді тексеру тесті",
        script:
          "Қане, балам, оқып-үйренген біліміңді осы он сұрақтық тест арқылы тексеріп көр! Жауап нұсқасын таңдап, «Келесі» батырмасын бассаң, дұрыс жауабы мен түсіндірмесі бірден көрінеді. Соңында нәтиже сертификатын басып шығаруға да болады.",
      };
    case "top":
    default:
      return {
        id: "top",
        label: "Негізгі бетке шолу",
        script:
          "Армысың, балам! Абай Құнанбайұлы атындағы сексен жетінші мектеп-гимназияның «Қазақтың тұрмыстық ырым-тыйымдары» танымдық порталына қош келдің! Бұл сайтта сен қазақ халқының ғасырлар бойы қалыптасқан тәрбиелік, тарихи және өмірлік өсиеттерімен танысып, бейнематериалдар көріп, тест тапсыра аласың. Қосымша сұрағың болса, оң жақтағы Данагөй ИИ көмекшіге жүгін!",
      };
  }
}

