import type {
  IntegrativeQuestion,
  Lesson,
  Question,
  Reference,
  Stage,
  Subject,
} from "./types.ts";
import { CELL_BIOLOGY_LESSONS } from "./cell-biology.ts";
import { BIOCHEMISTRY_LESSONS } from "./biochemistry.ts";
import { ANATOMY_LESSONS } from "./anatomy.ts";
import { PHYSIOLOGY_LESSONS } from "./physiology.ts";
import { MICROBIOLOGY_LESSONS } from "./microbiology.ts";
import { PATHOLOGY_LESSONS } from "./pathology.ts";
import { INTEGRATIVE_QUESTIONS } from "./integrative.ts";
import { REFERENCES, REFERENCE_MAP } from "./references.ts";

export { REFERENCES, REFERENCE_MAP };
export type { IntegrativeQuestion, Lesson, Question, Reference, Stage, Subject };

export const SUBJECTS: Subject[] = [
  {
    id: "cell-biology",
    titleAr: "علم الخلية",
    titleEn: "Cell Biology",
    tagline: "وحدة الحياة تتكشف",
    description:
      "ابدأ من الخلية: كيف تبني حدودها، وتنقل المواد، وتقرأ جيناتها، وتنقسم بدقة. هذا هو الأساس الذي تفهم به كل نسيج وعضو ومرض.",
    outcomes: [
      "تميّز بين بدائيات النواة وحقيقياتها ووظائف العضيات.",
      "تفسّر النقل عبر الغشاء والتناضح والنقل النشط.",
      "تربط التعبير الجيني ودورة الخلية بفهم السرطان لاحقًا.",
    ],
    icon: "cell",
    color: "#0c736b",
    soft: "#dff2ed",
  },
  {
    id: "biochemistry",
    titleAr: "الكيمياء الحيوية",
    titleEn: "Biochemistry",
    tagline: "جزيئات تصنع الحياة",
    description:
      "اللغة الكيميائية للجسم: الكربوهيدرات والليبيدات والبروتينات والأحماض النووية، ثم الإنزيمات ومسارات إنتاج الطاقة ATP.",
    outcomes: [
      "تربط تركيب الجزيئات الحيوية بوظائفها.",
      "تفسّر عمل الإنزيم وتنظيمه وتأثير الحرارة وpH والمثبطات.",
      "تلخّص التنفس الخلوي والبناء الضوئي ومواقع كل مرحلة.",
    ],
    icon: "molecule",
    color: "#b25a2c",
    soft: "#fbeadf",
  },
  {
    id: "anatomy",
    titleAr: "التشريح البشري",
    titleEn: "Human Anatomy",
    tagline: "البنية قبل الوظيفة",
    description:
      "من الأنسجة الأربعة إلى العظام والعضلات والقلب والرئتين: تعلّم «الخريطة» التي تحدث فوقها كل وظائف الجسم.",
    outcomes: [
      "تقارن بين الأنسجة الأربعة الأساسية ووظائفها.",
      "تحدد حجرات القلب وصماماته ومساري الدورة الدموية.",
      "تصف تركيب المفصل والساركومير وشجرة المجاري الهوائية.",
    ],
    icon: "bone",
    color: "#7c4d8a",
    soft: "#f1e7f5",
  },
  {
    id: "physiology",
    titleAr: "فسيولوجيا الإنسان",
    titleEn: "Human Physiology",
    tagline: "كيف تعمل الأجهزة معًا",
    description:
      "لا يكفي أن تعرف الشكل؛ هنا نفهم الوظيفة: نبض القلب وضغط الدم، تبادل الغازات، تكوين البول، السيالة العصبية، وثبات البيئة الداخلية.",
    outcomes: [
      "تفسّر نبض القلب وضغط الدم وتبادل الغازات.",
      "تشرح خطوات تكوين البول وتنظيم الماء والضغط.",
      "تربط السيالة العصبية والمشبك والجهاز العصبي الذاتي.",
    ],
    icon: "pulse",
    color: "#2f6ea5",
    soft: "#e4eef8",
  },
  {
    id: "microbiology",
    titleAr: "الأحياء الدقيقة",
    titleEn: "Microbiology",
    tagline: "عالم لا يُرى بعين مجردة",
    description:
      "تعرّف على البكتيريا والفطريات والأوليات والفيروسات: بنيتها، ونموها، وكيف تقاومها المضادات الحيوية والمناعة واللقاحات.",
    outcomes: [
      "تقارن بين المجموعات الميكروبية الرئيسية.",
      "تشرح منحنى نمو البكتيريا وآليات المضادات الحيوية.",
      "تفسّر لماذا لا تعالج المضادات الفيروسات وكيف تنشأ المقاومة.",
    ],
    icon: "microbe",
    color: "#67752d",
    soft: "#eef1dc",
  },
  {
    id: "pathology",
    titleAr: "أساسيات علم الأمراض",
    titleEn: "Basic Pathology",
    tagline: "حين يختل الاتزان",
    description:
      "اربط كل ما تعلمته بفهم المرض: إصابة الخلية والتكيف والموت، الالتهاب والمناعة، ثم الأورام والانتشار والوقاية.",
    outcomes: [
      "تقارن بين التكيف الخلوي والنخر والاستماتة.",
      "تشرح أحداث الالتهاب الحاد وتحوله إلى مزمن.",
      "تفسّر تكوّن الأورام والانتشار وعوامل الوقاية.",
    ],
    icon: "pathology",
    color: "#b04343",
    soft: "#f8e4e1",
  },
];

export const STAGES: Stage[] = [
  {
    id: 1,
    titleAr: "الأساس الجزيئي والخلوي",
    titleEn: "Molecular & Cellular Foundations",
    description:
      "ابنِ لغتك العلمية الأولى: الخلية، والجزيئات التي تبنيها، والغشاء الذي يحكم حدودها، والإنزيمات التي تسرّع تفاعلاتها.",
  },
  {
    id: 2,
    titleAr: "الطاقة والتخصص والتنوع",
    titleEn: "Energy, Specialization & Diversity",
    description:
      "كيف تصنع الخلية طاقتها وتتخصص إلى أنسجة؟ وكيف تنمو الميكروبات وتُقاوم؟ هنا تلتقي الكيمياء الحيوية بعلم الأنسجة والأحياء الدقيقة.",
  },
  {
    id: 3,
    titleAr: "أجهزة الجسم المتكاملة",
    titleEn: "Integrated Organ Systems",
    description:
      "من الأنسجة إلى القلب والرئتين والكلى والأعصاب: التشريح يلتقي بالوظيفة، وكل جهاز يعتمد على الآخر.",
  },
  {
    id: 4,
    titleAr: "التكامل السريري: فهم المرض",
    titleEn: "Clinical Integration: Understanding Disease",
    description:
      "ماذا يحدث عندما تتعطل الضوابط؟ الفيروسات، وإصابة الخلايا، والالتهاب، والأورام. هنا تصبح قادرًا على ربط الطبقات ببعضها.",
  },
];

const ALL_LESSONS: Lesson[] = [
  ...CELL_BIOLOGY_LESSONS,
  ...BIOCHEMISTRY_LESSONS,
  ...ANATOMY_LESSONS,
  ...PHYSIOLOGY_LESSONS,
  ...MICROBIOLOGY_LESSONS,
  ...PATHOLOGY_LESSONS,
];

/** The single authoritative order of the progressive curriculum. */
const CURRICULUM_SEQUENCE: string[][] = [
  ["cell-unit-of-life", "biochem-macromolecules", "cell-membrane", "biochem-enzymes"],
  [
    "biochem-metabolism",
    "cell-genes-division",
    "anatomy-tissues",
    "microbiology-microbes",
    "microbiology-growth-antibiotics",
  ],
  [
    "anatomy-musculoskeletal",
    "anatomy-heart-lungs",
    "physiology-circulation",
    "physiology-respiration",
    "physiology-kidney",
    "physiology-nervous",
  ],
  [
    "microbiology-viruses",
    "pathology-cell-injury",
    "pathology-inflammation-immunity",
    "pathology-neoplasia",
  ],
];

const lessonBySlug = new Map(ALL_LESSONS.map((l) => [l.slug, l]));

export const ORDERED_SLUGS: string[] = CURRICULUM_SEQUENCE.flat();
export const ORDERED_LESSONS: Lesson[] = ORDERED_SLUGS.map((slug, index) => {
  const lesson = lessonBySlug.get(slug);
  if (!lesson) throw new Error(`Curriculum sequence references unknown lesson: ${slug}`);
  return Object.assign(Object.create(Object.getPrototypeOf(lesson)), lesson, { sequence: index + 1 });
});

const subjectById = new Map(SUBJECTS.map((s) => [s.id, s]));
const stageById = new Map(STAGES.map((s) => [s.id, s]));
const sequenceBySlug = new Map(ORDERED_SLUGS.map((slug, i) => [slug, i + 1]));

export interface LessonSummary {
  slug: string;
  sequence: number;
  subjectId: string;
  subjectTitleAr: string;
  subjectTitleEn: string;
  subjectColor: string;
  subjectSoft: string;
  subjectIcon: string;
  stage: number;
  stageTitleAr: string;
  titleAr: string;
  titleEn: string;
  summary: string;
  duration: number;
  questionCount: number;
  tutorConceptId?: string;
}

export function toSummary(lesson: Lesson): LessonSummary {
  const subject = subjectById.get(lesson.subjectId);
  const stage = stageById.get(lesson.stage);
  if (!subject || !stage) throw new Error(`Lesson ${lesson.slug} has an invalid subject or stage`);
  return {
    slug: lesson.slug,
    sequence: sequenceBySlug.get(lesson.slug) ?? 0,
    subjectId: lesson.subjectId,
    subjectTitleAr: subject.titleAr,
    subjectTitleEn: subject.titleEn,
    subjectColor: subject.color,
    subjectSoft: subject.soft,
    subjectIcon: subject.icon,
    stage: lesson.stage,
    stageTitleAr: stage.titleAr,
    titleAr: lesson.titleAr,
    titleEn: lesson.titleEn,
    summary: lesson.summary,
    duration: lesson.duration,
    questionCount: lesson.quiz.length,
    tutorConceptId: lesson.tutorConceptId,
  };
}

export const LESSON_SUMMARIES: LessonSummary[] = ORDERED_LESSONS.map(toSummary);

export function getLesson(slug: string): Lesson | undefined {
  return lessonBySlug.get(slug);
}

export function getSubject(id: string): Subject | undefined {
  return subjectById.get(id);
}

export function getStage(id: number): Stage | undefined {
  return stageById.get(id);
}

export function getNeighbors(slug: string): { previous: LessonSummary | null; next: LessonSummary | null } {
  const idx = ORDERED_SLUGS.indexOf(slug);
  if (idx < 0) return { previous: null, next: null };
  return {
    previous: idx > 0 ? LESSON_SUMMARIES[idx - 1] : null,
    next: idx < ORDERED_SLUGS.length - 1 ? LESSON_SUMMARIES[idx + 1] : null,
  };
}

export interface LessonDetail extends LessonSummary {
  objectives: string[];
  sections: Lesson["sections"];
  keyTerms: Lesson["keyTerms"];
  connections: string;
  references: Reference[];
  glossaryCount: number;
  sectionCount: number;
}

export function getLessonDetail(slug: string): LessonDetail | undefined {
  const lesson = lessonBySlug.get(slug);
  if (!lesson) return undefined;
  const ids = new Set<string>();
  for (const s of lesson.sections) for (const r of s.refs) ids.add(r);
  for (const q of lesson.quiz) for (const r of q.refs) ids.add(r);
  const references = [...ids].map((id) => REFERENCE_MAP.get(id)).filter((r): r is Reference => Boolean(r));
  const summary = toSummary(lesson);
  return {
    ...summary,
    objectives: lesson.objectives,
    sections: lesson.sections,
    keyTerms: lesson.keyTerms,
    connections: lesson.connections,
    references,
    glossaryCount: lesson.keyTerms.length,
    sectionCount: lesson.sections.length,
  };
}

export function getCurriculum() {
  return {
    stages: STAGES.map((stage) => ({
      ...stage,
      lessons: LESSON_SUMMARIES.filter((l) => l.stage === stage.id),
    })),
    subjects: SUBJECTS.map((subject) => ({
      ...subject,
      lessonCount: LESSON_SUMMARIES.filter((l) => l.subjectId === subject.id).length,
      lessons: LESSON_SUMMARIES.filter((l) => l.subjectId === subject.id),
    })),
    totalLessons: LESSON_SUMMARIES.length,
  };
}

export function getReferences(): Reference[] {
  return REFERENCES;
}

/** Sanitised question sent to the browser before an answer is submitted. */
export type PublicQuestion = Omit<Question, "correct" | "explanation" | "refs" | "misconception"> & {
  subjectId: string;
  lessonSlug: string | null;
  number: number;
};

export interface QuizSet {
  id: string;
  type: "lesson" | "integrative";
  titleAr: string;
  titleEn: string;
  description: string;
  subjectId: string | null;
  lessonSlug: string | null;
  questions: Question[];
  refs: string[];
}

const quizSets = new Map<string, QuizSet>();

for (const lesson of ORDERED_LESSONS) {
  const ids = new Set<string>();
  for (const q of lesson.quiz) for (const r of q.refs) ids.add(r);
  quizSets.set(lesson.slug, {
    id: lesson.slug,
    type: "lesson",
    titleAr: `اختبار: ${lesson.titleAr}`,
    titleEn: `Quiz: ${lesson.titleEn}`,
    description: "ثلاثة أسئلة تقيس الفهم المفاهيمي مع تفسير فوري لكل إجابة.",
    subjectId: lesson.subjectId,
    lessonSlug: lesson.slug,
    questions: lesson.quiz,
    refs: [...ids],
  });
}

quizSets.set("integrative", {
  id: "integrative",
  type: "integrative",
  titleAr: "التحدي التكاملي",
  titleEn: "Integrative Challenge",
  description:
    "ثماني حالات وأسئلة تربط الخلية والكيمياء الحيوية والتشريح والفسيولوجيا والأحياء الدقيقة وعلم الأمراض. مناسب بعد إكمال المراحل الأربع.",
  subjectId: null,
  lessonSlug: null,
  questions: INTEGRATIVE_QUESTIONS,
  refs: [...new Set(INTEGRATIVE_QUESTIONS.flatMap((q) => q.refs))],
});

export function getQuizSet(id: string): QuizSet | undefined {
  return quizSets.get(id);
}

export function getQuizSetMeta(set: QuizSet) {
  return {
    id: set.id,
    type: set.type,
    titleAr: set.titleAr,
    titleEn: set.titleEn,
    description: set.description,
    subjectId: set.subjectId,
    lessonSlug: set.lessonSlug,
    questionCount: set.questions.length,
    refs: set.refs,
    subject: set.subjectId ? subjectById.get(set.subjectId) ?? null : null,
    lessonTitleAr: set.lessonSlug ? lessonBySlug.get(set.lessonSlug)?.titleAr ?? null : null,
  };
}

export function getSanitizedQuestions(setId: string): PublicQuestion[] | null {
  const set = quizSets.get(setId);
  if (!set) return null;
  return set.questions.map((q, index) => ({
    id: q.id,
    type: q.type,
    prompt: q.prompt,
    options: q.options,
    subjectId: set.subjectId ?? (q as IntegrativeQuestion).subjectId,
    lessonSlug: set.lessonSlug,
    number: index + 1,
  }));
}

export function getAllQuizMeta() {
  return [...quizSets.values()].map(getQuizSetMeta);
}

export interface QuestionLookup {
  question: Question;
  set: QuizSet;
  subjectId: string;
  lessonSlug: string | null;
  number: number;
}

const questionLookup = new Map<string, QuestionLookup>();
for (const set of quizSets.values()) {
  set.questions.forEach((q, index) => {
    const subjectId = set.subjectId ?? (q as IntegrativeQuestion).subjectId;
    questionLookup.set(q.id, { question: q, set, subjectId, lessonSlug: set.lessonSlug, number: index + 1 });
  });
}

export function findQuestion(id: string): QuestionLookup | undefined {
  return questionLookup.get(id);
}

export function getContentStats() {
  const questionCount = [...quizSets.values()].reduce((sum, s) => sum + s.questions.length, 0);
  return {
    subjects: SUBJECTS.length,
    lessons: LESSON_SUMMARIES.length,
    stages: STAGES.length,
    quizSets: quizSets.size,
    questions: questionCount,
    references: REFERENCES.length,
    labs: 3,
  };
}

/** Validates cross-references and item banks at boot and in tests. */
export function validateContent(): string[] {
  const errors: string[] = [];
  const seenSlugs = new Set<string>();
  const seenQuestionIds = new Set<string>();

  for (const lesson of ALL_LESSONS) {
    if (seenSlugs.has(lesson.slug)) errors.push(`Duplicate lesson slug: ${lesson.slug}`);
    seenSlugs.add(lesson.slug);
    if (!subjectById.has(lesson.subjectId)) errors.push(`Unknown subject on ${lesson.slug}: ${lesson.subjectId}`);
    if (!stageById.has(lesson.stage)) errors.push(`Unknown stage on ${lesson.slug}: ${lesson.stage}`);
    if (!lesson.sections.length) errors.push(`Lesson has no sections: ${lesson.slug}`);
    if (!lesson.objectives.length) errors.push(`Lesson has no objectives: ${lesson.slug}`);
    if (!lesson.keyTerms.length) errors.push(`Lesson has no key terms: ${lesson.slug}`);
    if (lesson.quiz.length !== 3) errors.push(`Lesson quiz must have exactly 3 questions: ${lesson.slug}`);

    for (const section of lesson.sections) {
      if (!section.refs.length) errors.push(`Section without refs: ${lesson.slug} / ${section.heading}`);
      for (const ref of section.refs) if (!REFERENCE_MAP.has(ref)) errors.push(`Unknown ref ${ref} in ${lesson.slug}`);
    }
    for (const term of lesson.keyTerms) {
      if (!term.ar || !term.en || !term.definition) errors.push(`Incomplete key term in ${lesson.slug}`);
    }
    for (const q of lesson.quiz) validateQuestion(q, seenQuestionIds, errors, lesson.slug);
    if (lesson.tutorConceptId && !TUTOR_CONCEPT_IDS.has(lesson.tutorConceptId)) {
      errors.push(`Unknown tutor concept on ${lesson.slug}: ${lesson.tutorConceptId}`);
    }
  }

  for (const slug of ORDERED_SLUGS) {
    if (!lessonBySlug.has(slug)) errors.push(`Sequence references unknown lesson: ${slug}`);
  }
  if (ORDERED_SLUGS.length !== ALL_LESSONS.length) errors.push("Curriculum sequence does not include every lesson");
  if (new Set(ORDERED_SLUGS).size !== ORDERED_SLUGS.length) errors.push("Curriculum sequence contains duplicates");

  for (const q of INTEGRATIVE_QUESTIONS) {
    validateQuestion(q, seenQuestionIds, errors, "integrative");
    if (!subjectById.has(q.subjectId)) errors.push(`Integrative question ${q.id} has unknown subject ${q.subjectId}`);
  }
  if (INTEGRATIVE_QUESTIONS.length !== 8) errors.push("Integrative challenge must have 8 questions");

  for (const ref of REFERENCES) {
    if (!ref.id || !ref.title || !ref.authors || !ref.year) errors.push(`Incomplete reference: ${ref.id}`);
    for (const s of ref.subjects) if (!subjectById.has(s)) errors.push(`Reference ${ref.id} has unknown subject ${s}`);
  }
  return errors;
}

function validateQuestion(q: Question, seen: Set<string>, errors: string[], context: string) {
  if (seen.has(q.id)) errors.push(`Duplicate question id: ${q.id}`);
  seen.add(q.id);
  if (!["mcq", "multi", "boolean"].includes(q.type)) errors.push(`Invalid type on ${q.id}`);
  if (q.options.length < 2) errors.push(`Question ${q.id} needs at least two options`);
  if (!q.correct.length || q.correct.some((i) => i < 0 || i >= q.options.length)) errors.push(`Invalid correct indexes on ${q.id}`);
  if (new Set(q.correct).size !== q.correct.length) errors.push(`Duplicate correct indexes on ${q.id}`);
  if ((q.type === "mcq" || q.type === "boolean") && q.correct.length !== 1) errors.push(`${q.type} ${q.id} must have exactly one correct answer`);
  if (q.type === "multi" && q.correct.length < 2) errors.push(`Multi question ${q.id} should have at least two correct answers`);
  if (!q.explanation || q.explanation.length < 30) errors.push(`Question ${q.id} needs a meaningful explanation`);
  if (!q.misconception?.id || !q.misconception?.labelAr) errors.push(`Question ${q.id} needs a misconception tag`);
  if (!q.refs.length) errors.push(`Question ${q.id} has no references`);
  for (const ref of q.refs) if (!REFERENCE_MAP.has(ref)) errors.push(`Unknown ref ${ref} in question ${q.id} (${context})`);
}

// Kept near the bottom to avoid a circular import at module-evaluation time.
import { TUTOR_CONCEPT_IDS } from "../tutor/concepts.ts";
