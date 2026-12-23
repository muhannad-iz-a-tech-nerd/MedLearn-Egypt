import type { Db } from "./db.ts";
import { allRows, getRow } from "./db.ts";
import {
  findQuestion,
  getLesson,
  getQuizSet,
  LESSON_SUMMARIES,
  ORDERED_LESSONS,
  ORDERED_SLUGS,
  STAGES,
  SUBJECTS,
  getContentStats,
} from "./content/index.ts";
import { TUTOR_CONCEPTS } from "./tutor/concepts.ts";
import type { Question } from "./content/types.ts";
import { nowIso } from "./utils.ts";

export const MASTERY_FORMULA =
  "الإتقان التقديري للدرس = 40% لإكمال الدرس + 60% لأفضل نتيجة في اختبار الدرس. الدرس غير المكتمل أو الاختبار غير المحاول لا يضيف نقاطًا، لذلك يبدأ الإتقان من 0 ويرتفع تدريجيًا.";

const CAIRO_DATE = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Cairo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function cairoDate(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "";
  return CAIRO_DATE.format(d);
}

function addDaysToDateString(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const t = Date.UTC(y, m - 1, d) + days * 86_400_000;
  const dt = new Date(t);
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

interface ProgressRow {
  lesson_slug: string;
  status: string;
  completed_at: string | null;
  last_viewed_at: string;
  view_count: number;
}

interface QuizBestRow {
  set_id: string;
  best_score: number | null;
  attempts: number;
  last_completed_at: string | null;
}

export interface LessonUserStat {
  completed: boolean;
  completedAt: string | null;
  bestScore: number | null;
  attempts: number;
  lastViewedAt: string | null;
  lastCompletedAt: string | null;
  lastActivityAt: string | null;
  mastery: number;
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function lessonMasteryScore(completed: boolean, bestScore: number | null): number {
  return round1((0.4 * (completed ? 1 : 0) + 0.6 * ((bestScore ?? 0) / 100)) * 100);
}

/** Per-lesson progress + best quiz result for one learner. */
export function getUserLessonStats(db: Db, userId: number): Record<string, LessonUserStat> {
  const progress = allRows<ProgressRow>(db, "SELECT * FROM lesson_progress WHERE user_id = ?", userId);
  const quizzes = allRows<QuizBestRow>(
    db,
    `SELECT set_id, MAX(score) AS best_score, COUNT(*) AS attempts, MAX(completed_at) AS last_completed_at
     FROM quiz_attempts WHERE user_id = ? AND status = 'completed' AND set_type = 'lesson'
     GROUP BY set_id`,
    userId,
  );
  const progressBySlug = new Map(progress.map((p) => [p.lesson_slug, p]));
  const quizBySlug = new Map(quizzes.map((q) => [q.set_id, q]));
  const out: Record<string, LessonUserStat> = {};
  for (const lesson of ORDERED_LESSONS) {
    const p = progressBySlug.get(lesson.slug);
    const q = quizBySlug.get(lesson.slug);
    const completed = p?.status === "completed";
    const bestScore = q?.best_score ?? null;
    const candidates = [p?.last_viewed_at, q?.last_completed_at].filter((x): x is string => Boolean(x));
    const lastActivityAt = candidates.length
      ? candidates.reduce((a, b) => (new Date(a).getTime() >= new Date(b).getTime() ? a : b))
      : null;
    out[lesson.slug] = {
      completed,
      completedAt: p?.completed_at ?? null,
      bestScore: bestScore === null ? null : round1(Number(bestScore)),
      attempts: q?.attempts ?? 0,
      lastViewedAt: p?.last_viewed_at ?? null,
      lastCompletedAt: q?.last_completed_at ?? null,
      lastActivityAt,
      mastery: lessonMasteryScore(completed, bestScore),
    };
  }
  return out;
}

/** Compact progress map for curriculum lists. */
export function getUserProgressMap(db: Db, userId: number) {
  const stats = getUserLessonStats(db, userId);
  const out: Record<string, { completed: boolean; bestScore: number | null; attempts: number; mastery: number }> = {};
  for (const [slug, s] of Object.entries(stats)) {
    out[slug] = { completed: s.completed, bestScore: s.bestScore, attempts: s.attempts, mastery: s.mastery };
  }
  return out;
}

export interface AttemptRow {
  id: number;
  user_id: number;
  set_id: string;
  set_type: "lesson" | "integrative";
  subject_id: string | null;
  lesson_slug: string | null;
  status: "in_progress" | "completed" | "abandoned";
  score: number;
  correct_count: number;
  answered_count: number;
  total_count: number;
  started_at: string;
  completed_at: string | null;
  duration_seconds: number | null;
}

function publicAttempt(row: AttemptRow) {
  return {
    id: row.id,
    setId: row.set_id,
    setType: row.set_type,
    subjectId: row.subject_id,
    lessonSlug: row.lesson_slug,
    status: row.status,
    score: row.status === "completed" ? round1(Number(row.score)) : null,
    correctCount: row.correct_count,
    answeredCount: row.answered_count,
    totalCount: row.total_count,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    durationSeconds: row.duration_seconds,
  };
}

export function toPublicAttempt(row: AttemptRow) {
  return publicAttempt(row);
}

export interface AnswerRow {
  id: number;
  attempt_id: number;
  user_id: number;
  question_id: string;
  selected_json: string;
  is_correct: number;
  misconception_id: string | null;
  misconception_label: string | null;
  answered_at: string;
}

export interface PublicAnswer {
  questionId: string;
  selected: number[];
  isCorrect: boolean;
  correct: number[];
  explanation: string;
  refs: string[];
  misconception: { id: string; labelAr: string } | null;
  answeredAt: string;
}

export function safeParseSelected(json: string): number[] {
  try {
    const parsed = JSON.parse(json);
    if (Array.isArray(parsed)) return parsed.filter((n) => typeof n === "number" && Number.isInteger(n));
  } catch {
    // ignore malformed legacy rows
  }
  return [];
}

/** Full attempt view; correct answers are only included for questions the learner has already answered. */
export function buildAttemptView(db: Db, attempt: AttemptRow) {
  const set = getQuizSet(attempt.set_id);
  if (!set) return { attempt: publicAttempt(attempt), questions: [] };
  const answers = allRows<AnswerRow>(db, "SELECT * FROM quiz_answers WHERE attempt_id = ?", attempt.id);
  const answerByQuestion = new Map(answers.map((a) => [a.question_id, a]));
  const questions = set.questions.map((q, index) => {
    const base = {
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      options: q.options,
      subjectId: set.subjectId ?? (q as Question & { subjectId?: string }).subjectId ?? "",
      lessonSlug: set.lessonSlug,
      number: index + 1,
      answer: null as PublicAnswer | null,
    };
    const a = answerByQuestion.get(q.id);
    if (a) {
      base.answer = {
        questionId: q.id,
        selected: safeParseSelected(a.selected_json),
        isCorrect: Boolean(a.is_correct),
        correct: q.correct,
        explanation: q.explanation,
        refs: q.refs,
        misconception: a.misconception_id
          ? { id: a.misconception_id, labelAr: a.misconception_label ?? q.misconception.labelAr }
          : null,
        answeredAt: a.answered_at,
      };
    }
    return base;
  });
  return { attempt: publicAttempt(attempt), questions };
}

export function getNextStep(stats: Record<string, LessonUserStat>, integrative: { attempts: number; bestScore: number | null }) {
  for (const lesson of ORDERED_LESSONS) {
    if (!stats[lesson.slug]?.completed) {
      return {
        type: "lesson" as const,
        lessonSlug: lesson.slug,
        setId: null as string | null,
        titleAr: lesson.titleAr,
        subtitleAr: `المرحلة ${lesson.stage} • ${SUBJECTS.find((s) => s.id === lesson.subjectId)?.titleAr ?? lesson.subjectId}`,
        reasonAr: "الدرس التالي في المسار التدريجي. اقرأه ثم اختبر نفسك لتبدأ بناء الإتقان.",
      };
    }
  }
  for (const lesson of ORDERED_LESSONS) {
    if ((stats[lesson.slug]?.bestScore ?? null) === null) {
      return {
        type: "quiz" as const,
        lessonSlug: lesson.slug,
        setId: lesson.slug,
        titleAr: `اختبار: ${lesson.titleAr}`,
        subtitleAr: "أكملت الدرس ولم تجرّب اختباره بعد",
        reasonAr: "اختبر فهمك للدرس الذي أكملته؛ نتيجة الاختبار تمثل 60% من إتقان الدرس.",
      };
    }
  }
  const lowest = [...ORDERED_LESSONS]
    .filter((l) => (stats[l.slug]?.bestScore ?? 100) < 80)
    .sort((a, b) => (stats[a.slug]?.bestScore ?? 0) - (stats[b.slug]?.bestScore ?? 0))[0];
  if (lowest) {
    return {
      type: "review" as const,
      lessonSlug: lowest.slug,
      setId: lowest.slug,
      titleAr: `مراجعة: ${lowest.titleAr}`,
      subtitleAr: `أفضل نتيجة لك ${stats[lowest.slug]?.bestScore}%`,
      reasonAr: "أعد قراءة الشرح ثم أعد الاختبار لرفع إتقانك وتثبيت المفاهيم التي تعثرت فيها.",
    };
  }
  if (integrative.attempts === 0) {
    return {
      type: "integrative" as const,
      lessonSlug: null as string | null,
      setId: "integrative",
      titleAr: "التحدي التكاملي",
      subtitleAr: "8 أسئلة حالة تربط كل المسار",
      reasonAr: "أتقنت الدروس واختباراتها. حان وقت ربط الخلية والأجهزة والأمراض في تحدٍ واحد.",
    };
  }
  return {
    type: "review" as const,
    lessonSlug: null as string | null,
    setId: "integrative",
    titleAr: "مراجعة شاملة",
    subtitleAr: "حافظ على إتقانك",
    reasonAr: "كل الدروس مكتملة وإتقانها مرتفع. راجع المفاهيم الضعيفة في دفتر الأخطاء أو أعد التحدي التكاملي.",
  };
}

export function buildAnalytics(db: Db, userId: number) {
  const stats = getUserLessonStats(db, userId);

  // Subject + overall mastery.
  const subjects = SUBJECTS.map((subject) => {
    const lessons = ORDERED_LESSONS.filter((l) => l.subjectId === subject.id);
    const completed = lessons.filter((l) => stats[l.slug]?.completed).length;
    const quizScores = lessons.map((l) => stats[l.slug]?.bestScore).filter((s): s is number => s !== null && s !== undefined);
    const mastery = round1(lessons.reduce((sum, l) => sum + (stats[l.slug]?.mastery ?? 0), 0) / Math.max(1, lessons.length));
    return {
      subjectId: subject.id,
      titleAr: subject.titleAr,
      titleEn: subject.titleEn,
      color: subject.color,
      soft: subject.soft,
      icon: subject.icon,
      lessonsTotal: lessons.length,
      lessonsCompleted: completed,
      quizzesAttempted: quizScores.length,
      completionPercent: Math.round((completed / Math.max(1, lessons.length)) * 100),
      quizAverage: quizScores.length ? round1(quizScores.reduce((a, b) => a + b, 0) / quizScores.length) : null,
      mastery,
    };
  });

  const lessonsCompleted = Object.values(stats).filter((s) => s.completed).length;
  const lessonQuizScores = Object.values(stats).map((s) => s.bestScore).filter((s): s is number => s !== null);
  const bestQuizScores = lessonQuizScores;
  const answered = getRow<{ total: number; correct: number }>(
    db,
    "SELECT COUNT(*) AS total, COALESCE(SUM(is_correct), 0) AS correct FROM quiz_answers WHERE user_id = ?",
    userId,
  ) ?? { total: 0, correct: 0 };
  const tryRow = getRow<{ n: number }>(
    db,
    "SELECT COUNT(*) AS n FROM quiz_attempts WHERE user_id = ? AND status = 'completed' AND set_type = 'lesson'",
    userId,
  ) ?? { n: 0 };
  const integrRow = getRow<{ attempts: number; best_score: number | null; last_completed_at: string | null }>(
    db,
    `SELECT COUNT(*) AS attempts, MAX(score) AS best_score, MAX(completed_at) AS last_completed_at
     FROM quiz_attempts WHERE user_id = ? AND status = 'completed' AND set_type = 'integrative'`,
    userId,
  ) ?? { attempts: 0, best_score: null, last_completed_at: null };
  const timeRow = getRow<{ seconds: number | null }>(
    db,
    "SELECT COALESCE(SUM(duration_seconds), 0) AS seconds FROM quiz_attempts WHERE user_id = ? AND status = 'completed'",
    userId,
  ) ?? { seconds: 0 };

  const overallMastery = round1(Object.values(stats).reduce((sum, s) => sum + s.mastery, 0) / Math.max(1, ORDERED_SLUGS.length));

  const overall = {
    mastery: overallMastery,
    lessonsCompleted,
    lessonsTotal: ORDERED_SLUGS.length,
    quizzesCompleted: tryRow.n,
    averageScore: bestQuizScores.length ? round1(bestQuizScores.reduce((a, b) => a + b, 0) / bestQuizScores.length) : null,
    questionsAnswered: answered.total,
    correctAnswers: answered.correct,
    accuracy: answered.total ? round1((answered.correct / answered.total) * 100) : null,
    studyMinutes: Math.round(Number(timeRow.seconds ?? 0) / 60),
  };

  const integrative = {
    attempts: integrRow.attempts,
    bestScore: integrRow.best_score === null ? null : round1(Number(integrRow.best_score)),
    lastCompletedAt: integrRow.last_completed_at,
  };

  // All wrong answers with their misconception tags.
  const wrong = allRows<{
    question_id: string;
    misconception_id: string | null;
    misconception_label: string | null;
    answered_at: string;
    selected_json: string;
    attempt_id: number;
  }>(
    db,
    "SELECT question_id, misconception_id, misconception_label, answered_at, selected_json, attempt_id FROM quiz_answers WHERE user_id = ? AND is_correct = 0 ORDER BY answered_at DESC, id DESC",
    userId,
  );

  const conceptMap = new Map<
    string,
    { id: string; labelAr: string; count: number; lastSeenAt: string; subjectId: string; lessonSlug: string | null; lessonTitleAr: string | null; revisionSetId: string }
  >();
  const mistakeItems: Array<{
    questionId: string;
    attemptId: number;
    prompt: string;
    type: string;
    selectedOptions: string[];
    correctOptions: string[];
    explanation: string;
    misconceptionId: string | null;
    misconceptionLabel: string | null;
    lessonSlug: string | null;
    lessonTitleAr: string | null;
    subjectId: string;
    subjectTitleAr: string | null;
    setTitleAr: string;
    setId: string;
    refs: string[];
    answeredAt: string;
  }> = [];
  const seenMistakeQuestion = new Set<string>();

  for (const w of wrong) {
    const info = findQuestion(w.question_id);
    if (!info) continue;
    const { question, subjectId, lessonSlug, set } = info;
    const lesson = lessonSlug ? getLesson(lessonSlug) : undefined;
    const subject = SUBJECTS.find((s) => s.id === subjectId);
    if (w.misconception_id) {
      const existing = conceptMap.get(w.misconception_id);
      if (existing) {
        existing.count += 1;
        // Data is ordered newest first, so keep the first label and recency.
      } else {
        conceptMap.set(w.misconception_id, {
          id: w.misconception_id,
          labelAr: w.misconception_label ?? question.misconception.labelAr,
          count: 1,
          lastSeenAt: w.answered_at,
          subjectId,
          lessonSlug,
          lessonTitleAr: lesson?.titleAr ?? null,
          revisionSetId: set.id,
        });
      }
    }
    if (mistakeItems.length < 24 && !seenMistakeQuestion.has(w.question_id)) {
      seenMistakeQuestion.add(w.question_id);
      const selected = safeParseSelected(w.selected_json);
      mistakeItems.push({
        questionId: w.question_id,
        attemptId: w.attempt_id,
        prompt: question.prompt,
        type: question.type,
        selectedOptions: selected.map((i) => question.options[i]).filter((s): s is string => Boolean(s)),
        correctOptions: question.correct.map((i) => question.options[i]).filter((s): s is string => Boolean(s)),
        explanation: question.explanation,
        misconceptionId: w.misconception_id ?? question.misconception.id,
        misconceptionLabel: w.misconception_label ?? question.misconception.labelAr,
        lessonSlug,
        lessonTitleAr: lesson?.titleAr ?? null,
        subjectId,
        subjectTitleAr: subject?.titleAr ?? null,
        setTitleAr: set.titleAr,
        setId: set.id,
        refs: [...question.refs],
        answeredAt: w.answered_at,
      });
    }
  }

  const weakConcepts = [...conceptMap.values()].sort((a, b) => b.count - a.count || (a.lastSeenAt < b.lastSeenAt ? 1 : -1)).slice(0, 8);

  // Completed attempts trend (oldest → newest, last 14).
  const completed = allRows<AttemptRow>(
    db,
    "SELECT * FROM quiz_attempts WHERE user_id = ? AND status = 'completed' ORDER BY completed_at ASC, id ASC",
    userId,
  );
  const trend = completed.slice(-14).map((a) => ({
    attemptId: a.id,
    setId: a.set_id,
    setType: a.set_type,
    titleAr: getQuizSet(a.set_id)?.titleAr ?? a.set_id,
    score: round1(Number(a.score)),
    correctCount: a.correct_count,
    totalCount: a.total_count,
    completedAt: a.completed_at,
  }));

  // Activity days in Cairo timezone for streak + weekly bars.
  const since = new Date(Date.now() - 400 * 86_400_000).toISOString();
  const activity = allRows<{ created_at: string }>(
    db,
    "SELECT created_at FROM activity_log WHERE user_id = ? AND created_at >= ? ORDER BY created_at ASC",
    userId,
    since,
  );
  const perDay = new Map<string, number>();
  for (const a of activity) {
    const day = cairoDate(a.created_at);
    if (day) perDay.set(day, (perDay.get(day) ?? 0) + 1);
  }
  const days = [...perDay.keys()].sort();
  let longest = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of days) {
    if (previous && addDaysToDateString(previous, 1) === day) run += 1;
    else run = 1;
    longest = Math.max(longest, run);
    previous = day;
  }
  const today = cairoDate(new Date());
  const yesterday = addDaysToDateString(today, -1);
  let current = 0;
  if (perDay.has(today) || perDay.has(yesterday)) {
    let cursor = perDay.has(today) ? today : yesterday;
    while (perDay.has(cursor)) {
      current += 1;
      cursor = addDaysToDateString(cursor, -1);
    }
  }
  const weeklyActivity: Array<{ date: string; count: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const day = addDaysToDateString(today, -i);
    weeklyActivity.push({ date: day, count: perDay.get(day) ?? 0 });
  }
  const streak = {
    current,
    longest,
    activeToday: perDay.has(today),
    lastActiveDate: days.length ? days[days.length - 1] : null,
    activeDaysTotal: days.length,
    weeklyActivity,
    timezone: "Africa/Cairo",
  };

  const recentRows = allRows<ProgressRow>(
    db,
    "SELECT * FROM lesson_progress WHERE user_id = ? ORDER BY last_viewed_at DESC LIMIT 4",
    userId,
  );
  const recentLessons = recentRows.flatMap((r) => {
    const lesson = getLesson(r.lesson_slug);
    if (!lesson) return [];
    return [{
      slug: r.lesson_slug,
      titleAr: lesson.titleAr,
      subjectId: lesson.subjectId,
      status: r.status,
      lastViewedAt: r.last_viewed_at,
      bestScore: stats[r.lesson_slug]?.bestScore ?? null,
    }];
  });

  const nextStep = getNextStep(stats, integrative);

  const lessonStats = ORDERED_LESSONS.map((l) => ({
    slug: l.slug,
    sequence: ORDERED_SLUGS.indexOf(l.slug) + 1,
    subjectId: l.subjectId,
    stage: l.stage,
    titleAr: l.titleAr,
    duration: l.duration,
    ...stats[l.slug],
  }));

  return {
    generatedAt: nowIso(),
    formula: MASTERY_FORMULA,
    overall,
    subjects,
    integrative,
    lessonStats,
    weakConcepts,
    mistakes: mistakeItems,
    trend,
    streak,
    nextStep,
    recentLessons,
  };
}

export function buildOverview() {
  return {
    stats: getContentStats(),
    subjects: SUBJECTS.map((s) => ({
      id: s.id,
      titleAr: s.titleAr,
      titleEn: s.titleEn,
      tagline: s.tagline,
      description: s.description,
      outcomes: s.outcomes,
      icon: s.icon,
      color: s.color,
      soft: s.soft,
      lessonCount: LESSON_SUMMARIES.filter((l) => l.subjectId === s.id).length,
    })),
    stages: STAGES.map((st) => ({
      ...st,
      lessonCount: LESSON_SUMMARIES.filter((l) => l.stage === st.id).length,
    })),
    tutorConceptCount: TUTOR_CONCEPTS.length,
    tutorConcepts: TUTOR_CONCEPTS.map((c) => ({ id: c.id, titleAr: c.titleAr, titleEn: c.titleEn, subjectId: c.subjectId, lessonSlug: c.lessonSlug })),
    labs: [
      {
        id: "cell",
        titleAr: "مختبر الخلية التفاعلي",
        titleEn: "Interactive Cell Lab",
        description: "خلية حيوانية ونباتية مرسومتان يدويًا بـSVG؛ اضغط على أي عضية لتعرف بنيتها ووظيفتها وقارن بين الخليتين.",
      },
      {
        id: "body",
        titleAr: "مستكشف أجهزة الجسم",
        titleEn: "Body Systems Explorer",
        description: "خمسة أجهزة (دوري، تنفسي، هضمي، بولي، عصبي) برسوم تخطيطية أصلية ومسارات وظيفية مبسطة.",
      },
      {
        id: "microscope",
        titleAr: "المجهر الافتراضي",
        titleEn: "Virtual Microscope",
        description: "بدّل بين شرائح بشرة البصل وخلايا باطن الخد وخميرة الخبز، وبدّل التكبير والتركيز وضوء المجهر لتقرأ الفرق بين الأشكال.",
      },
    ],
    safetyNote:
      "المحتوى تعليمي مبسّط لمنهج الثانوية وما بعده، وليس بديلًا عن استشارة الطبيب أو التشخيص أو وصف الأدوية. لا نجمع بريدًا إلكترونيًا ولا رقم هاتف.",
  };
}
