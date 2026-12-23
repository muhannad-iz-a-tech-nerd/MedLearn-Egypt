import {
  h,
  icon,
  bar,
  scorePill,
  subjectBadge,
  subjectMedallion,
  emptyState,
  formatDate,
  formatShortDate,
  formatWeekday,
  formatMinutes,
  richText,
} from "../ui.js";
import { radialGauge, lineChart, subjectBars, barChart } from "../charts.js";
import { fetchAnalytics, fetchOverview } from "../api.js";
import { store } from "../store.js";
import { crumbs, richBlocks, refLinks } from "./shared.js";
import { nextStepCard } from "./dashboard.js";

function overallLabel(value) {
  if (value >= 80) return "إتقان ممتاز";
  if (value >= 60) return "على الطريق الصحيح";
  if (value >= 30) return "أساس جيد ينمو";
  if (value > 0) return "بداية جيدة";
  return "ابدأ رحلتك";
}

function subjectBar(value, color, label) {
  const node = bar(value, { label, tone: "subject" });
  if (color) node.style.setProperty("--subject", color);
  return node;
}

function statTile(value, suffix, label) {
  return h(
    "div",
    { class: "stat-tile" },
    h("b", null, value, suffix ? h("small", null, suffix) : null),
    h("span", null, label),
  );
}

function questionTypeLabel(type) {
  if (type === "mcq") return "اختيار من متعدد";
  if (type === "boolean") return "صح أو خطأ";
  if (type === "multi") return "اختيار متعدد";
  return "سؤال";
}

export async function progressView() {
  const [analytics, overview] = await Promise.all([fetchAnalytics(), fetchOverview()]);
  const {
    generatedAt,
    formula,
    overall,
    subjects,
    integrative,
    weakConcepts,
    mistakes,
    trend,
    streak,
    lessonStats,
    nextStep,
  } = analytics;
  const overviewSubjects = overview.subjects ?? [];
  const subjectLookup = new Map(overviewSubjects.map((s) => [s.id, s]));
  for (const s of subjects ?? []) {
    if (!subjectLookup.has(s.subjectId)) subjectLookup.set(s.subjectId, s);
  }

  /* ------------------------------ Overall card --------------------------- */

  const tileItems = [
    statTile(`${overall.mastery}%`, null, "متوسط إتقان الدروس"),
    statTile(`${overall.lessonsCompleted}`, ` / ${overall.lessonsTotal}`, "دروس مكتملة"),
    statTile(
      `${overall.quizzesCompleted}`,
      overall.quizzesCompleted === 1 ? " اختبار" : " اختبارًا",
      overall.averageScore === null ? "متوسط أفضل النتائج: لم يُختبر بعد" : `متوسط أفضل النتائج ${overall.averageScore}%`,
    ),
    statTile(
      overall.accuracy === null ? "—" : `${overall.accuracy}%`,
      null,
      overall.questionsAnswered
        ? `دقة الإجابات: ${overall.correctAnswers} صحيحة من ${overall.questionsAnswered}`
        : "دقة الإجابات: لم تُجب عن أسئلة بعد",
    ),
    statTile(formatMinutes((overall.studyMinutes ?? 0) * 60), null, "زمن الاختبارات المكتملة"),
  ];

  let overallSummary;
  if (overall.lessonsCompleted === 0 && overall.quizzesCompleted === 0 && overall.questionsAnswered === 0) {
    overallSummary =
      "لم تبدأ رحلتك بعد. اقرأ أول درس في المسار التدريجي ثم اختبر فهمك؛ ستُبنى هنا صورة شفافة عن إتقانك خطوة بخطوة، مع خطوتك التالية دائمًا.";
  } else {
    overallSummary =
      `أتممت ${overall.lessonsCompleted} من ${overall.lessonsTotal} درسًا، وأجبت عن ${overall.questionsAnswered} سؤالًا في الاختبارات. ` +
      "هذه اللوحة تجمع إتقان الدروس، ودقة الإجابات، وسلسلة نشاطك اليومية بتوقيت القاهرة، وتقترح عليك خطوتك التالية.";
  }

  const nextHref =
    nextStep?.type === "lesson" && nextStep.lessonSlug
      ? `/lessons/${encodeURIComponent(nextStep.lessonSlug)}`
      : nextStep?.setId
        ? `/quiz/${encodeURIComponent(nextStep.setId)}`
        : "/curriculum";
  const nextIcon =
    nextStep?.type === "lesson" ? "book" : nextStep?.type === "integrative" ? "trophy" : nextStep?.type === "review" ? "refresh" : "quiz";

  const overallCard = h(
    "section",
    { class: "card overall-card", "aria-labelledby": "progress-title" },
    h(
      "div",
      { class: "overall-gauge" },
      radialGauge({ value: overall.mastery, size: 164, label: "الإتقان الكلي", color: "var(--primary)" }),
      h("strong", null, overallLabel(overall.mastery)),
      h("small", { class: "tiny muted" }, "متوسط إتقان الدروس"),
    ),
    h(
      "div",
      { class: "overall-copy" },
      h("span", { class: "eyebrow" }, "لوحة التقدّم"),
      h("h1", { id: "progress-title" }, "أين تقف اليوم… وما خطوتك التالية؟"),
      h("p", null, overallSummary),
      h("div", { class: "stat-tiles" }, tileItems),
      !store.isStudent
        ? h(
            "p",
            { class: "small", style: { "margin-top": "0.7rem", "line-height": "1.85", color: "var(--ink-2)" } },
            icon("sparkles", "muted"),
            " أنت في جلسة زائر: تقدّمك محفوظ لهذه الجلسة فقط. ",
            h("a", { href: "/register" }, "أنشئ حساب طالب"),
            " لتحفظه دائمًا وتفتح تغيير كلمة المرور.",
          )
        : null,
      h("div", { class: "formula-note" }, icon("info"), h("span", null, h("strong", null, "صيغة الإتقان: "), formula)),
      h(
        "div",
        { class: "row", style: { "margin-top": "0.85rem" } },
        h("a", { class: "btn btn-primary btn-sm", href: nextHref }, icon(nextIcon), "تابع من حيث توقفت"),
        h("a", { class: "btn btn-ghost btn-sm", href: "/curriculum" }, icon("layers"), "المنهج التدريجي"),
        h("a", { class: "btn btn-ghost btn-sm", href: "/quizzes" }, icon("quiz"), "بنك الاختبارات"),
      ),
    ),
  );

  /* ------------------------------ Left column ---------------------------- */

  const masteryPanel = h(
    "section",
    { class: "card progress-panel", "aria-labelledby": "mastery-title" },
    h(
      "div",
      { class: "chart-head" },
      h(
        "div",
        null,
        h("h2", { id: "mastery-title" }, icon("chart"), "الإتقان حسب المادة"),
        h("small", null, "متوسط إتقان دروس كل مادة من 100%"),
      ),
      h("span", { class: "pill pill-plain tiny" }, icon("layers"), `${subjects.length} مواد`),
    ),
    h(
      "div",
      { class: "chart-wrap" },
      subjectBars({
        items: subjects.map((s) => ({ label: s.titleAr, value: s.mastery, color: s.color })),
        ariaLabel: "نسبة الإتقان في كل مادة",
      }),
    ),
    h(
      "div",
      { class: "legend-row" },
      h("span", { class: "legend-item" }, "الإتقان = 40% لإكمال الدرس + 60% لأفضل نتيجة اختبار."),
    ),
    h(
      "div",
      { class: "subject-mastery-detail" },
      subjects.map((s) =>
        h(
          "div",
          { class: "subject-mastery-row" },
          h(
            "div",
            { class: "subject-mastery-head" },
            subjectMedallion({ icon: s.icon, color: s.color, soft: s.soft }, "sm"),
            h("strong", null, s.titleAr),
            h("small", { class: "en", dir: "ltr", lang: "en" }, s.titleEn),
            h("small", null, `${s.lessonsCompleted}/${s.lessonsTotal} درسًا`),
            h("small", null, s.quizAverage !== null ? `متوسط الاختبارات ${s.quizAverage}%` : "لم تُختبر بعد"),
            h("span", { class: "val" }, `${s.mastery}%`),
          ),
          subjectBar(s.mastery, s.color, `إتقان مادة ${s.titleAr}`),
        ),
      ),
    ),
  );

  const trendPoints = (trend ?? []).map((t, index) => ({
    value: t.score,
    label: `المحاولة ${index + 1}`,
    short: formatShortDate(t.completedAt) || `#${index + 1}`,
    title: `${t.titleAr} — ${t.score}% • ${formatDate(t.completedAt)}`,
  }));

  const trendPanel = h(
    "section",
    { class: "card progress-panel", "aria-labelledby": "trend-title" },
    h(
      "div",
      { class: "chart-head" },
      h(
        "div",
        null,
        h("h2", { id: "trend-title" }, icon("chart"), "تطوّر نتائجك"),
        h("small", null, "درجات المحاولات المكتملة من 100، الأقدم يسارًا والأحدث يمينًا."),
      ),
      trendPoints.length
        ? h(
            "span",
            { class: "pill pill-plain tiny" },
            icon("target"),
            `${trendPoints.length} ${trendPoints.length === 1 ? "محاولة" : "محاولات"} • الأحدث ${trend[trend.length - 1].score}%`,
          )
        : null,
    ),
    trendPoints.length
      ? [
          h(
            "div",
            { class: "chart-wrap" },
            lineChart({
              points: trendPoints,
              ariaLabel: "تطوّر الدرجات عبر المحاولات المكتملة",
              color: "var(--primary)",
            }),
          ),
          h(
            "div",
            { class: "legend-row" },
            h("span", { class: "legend-item" }, h("span", { class: "legend-swatch" }), "درجة المحاولة (%)"),
            h(
              "span",
              { class: "legend-item", style: { "margin-inline-start": "auto" } },
              icon("clock", "muted"),
              `آخر محاولة: ${formatDate(trend[trend.length - 1].completedAt)}`,
            ),
          ),
        ]
      : emptyState({
          iconName: "target",
          title: "لا توجد محاولات مكتملة بعد",
          text: "ابدأ أي اختبار قصير من بنك الاختبارات؛ بعد إنهائه ستظهر هنا منحنيات تطوّر درجاتك.",
          compact: true,
          action: h("a", { class: "btn btn-primary btn-sm", href: "/quizzes" }, icon("quiz"), "إلى بنك الاختبارات"),
        }),
  );

  /* ------------------------------ Right column --------------------------- */

  const weakPanel = h(
    "section",
    { class: "card progress-panel", "aria-labelledby": "weak-title" },
    h(
      "div",
      { class: "chart-head" },
      h(
        "div",
        null,
        h("h2", { id: "weak-title" }, icon("sparkles"), "مفاهيم تحتاج انتباهًا"),
        h("small", null, "الأفكار الشائعة وراء إجاباتك الخاطئة، الأكثر تكرارًا أولًا."),
      ),
    ),
    weakConcepts?.length
      ? h(
          "div",
          { class: "weak-list" },
          weakConcepts.map((c) => {
            const subject = subjectLookup.get(c.subjectId);
            const lessonTitle = c.lessonTitleAr ?? "مراجعة عامة";
            return h(
              "div",
              { class: "weak-item" },
              h("span", { class: "weak-count", "aria-label": `تكررت ${c.count} مرة` }, `×${c.count}`),
              h(
                "div",
                { class: "grow" },
                h("b", null, c.labelAr),
                h(
                  "small",
                  null,
                  subject?.titleAr ? `${subject.titleAr} • ` : "",
                  c.lessonSlug
                    ? h("a", { href: `/lessons/${encodeURIComponent(c.lessonSlug)}`, title: `افتح درس: ${lessonTitle}` }, lessonTitle)
                    : lessonTitle,
                ),
              ),
              h(
                "a",
                {
                  class: "link-arrow",
                  href: `/quiz/${encodeURIComponent(c.revisionSetId)}`,
                  title: `أعد اختبار: ${lessonTitle}`,
                },
                "اختبر",
                icon("arrowLeft"),
              ),
            );
          }),
        )
      : emptyState({
          iconName: "shield",
          title: "لا مفاهيم متعثرة بعد",
          text: "كل خطأ في اختباراتك يظهر هنا مع تفسيره ومرجعه، ليتحول إلى نقطة قوة.",
          compact: true,
        }),
  );

  const weekly = streak.weeklyActivity ?? [];
  const weeklyItems = weekly.map((day) => ({
    label: formatWeekday(day.date),
    value: day.count,
    title: `${day.date}: ${day.count} ${day.count === 1 ? "نشاط" : "أنشطة"}`,
  }));

  const streakPanel = h(
    "section",
    { class: "card progress-panel", "aria-labelledby": "streak-title" },
    h(
      "div",
      { class: "chart-head" },
      h(
        "div",
        null,
        h("h2", { id: "streak-title" }, icon("flame"), "سلسلة النشاط"),
        h("small", null, "كل نشاط تعليمي بتوقيت القاهرة يمدّ سلسلتك اليومية."),
      ),
      h(
        "span",
        { class: `pill tiny ${streak.activeToday ? "pill-ok" : "pill-plain"}` },
        icon(streak.activeToday ? "check" : "clock"),
        streak.activeToday ? "نشطت اليوم" : "لم تنشط اليوم",
      ),
    ),
    h(
      "div",
      { class: "streak-panel" },
      h(
        "div",
        { class: "streak-big" },
        h("span", { class: "flame", "aria-hidden": "true" }, icon("flame")),
        h(
          "div",
          null,
          h("b", null, `${streak.current} ${streak.current === 1 ? "يوم" : "أيام"}`),
          h("small", null, streak.activeToday ? "نشاط متواصل اليوم" : "السلسلة الحالية"),
        ),
      ),
      h(
        "div",
        { class: "streak-facts" },
        h(
          "span",
          null,
          icon(streak.activeToday ? "check" : "clock"),
          streak.activeToday ? "سجّلت نشاطًا اليوم — أحسنت!" : "ابدأ نشاطًا اليوم لتفتح سلسلة جديدة",
        ),
        h("span", null, icon("award"), `أطول سلسلة: ${streak.longest} ${streak.longest === 1 ? "يوم" : "أيام"}`),
        h("span", null, icon("layers"), `إجمالي أيام النشاط: ${streak.activeDaysTotal}`),
        h("span", null, icon("globe"), "التوقيت: القاهرة (Africa/Cairo)"),
      ),
    ),
    h(
      "div",
      { class: "weekly-chart" },
      barChart({
        items: weeklyItems,
        ariaLabel: "عدد الأنشطة التعليمية في آخر سبعة أيام",
        color: "var(--primary)",
      }),
    ),
    h(
      "div",
      { class: "legend-row" },
      h("span", { class: "legend-item" }, h("span", { class: "legend-swatch" }), "آخر 7 أيام — ارتفاع العمود = عدد الأنشطة المسجّلة"),
      h(
        "span",
        { class: "legend-item", style: { "margin-inline-start": "auto" } },
        `آخر نشاط: ${streak.lastActiveDate ? formatDate(`${streak.lastActiveDate}T12:00:00`) : "—"}`,
      ),
    ),
  );

  const guidePanel = h(
    "section",
    { class: "card progress-panel", "aria-labelledby": "guide-title" },
    h(
      "div",
      { class: "chart-head" },
      h("div", null, h("h2", { id: "guide-title" }, icon("info"), "كيف نقرأ الأرقام؟")),
    ),
    h(
      "ul",
      { class: "data-list", style: { "margin-top": "0" } },
      h("li", null, icon("check"), h("span", null, h("strong", null, "إتقان الدرس = "), "40% لإكمال الدرس + 60% لأفضل نتيجة اختبار. إكمال الدرس وحده يعطي 40%، والاختبار وحده 60%.")),
      h("li", null, icon("check"), h("span", null, h("strong", null, "الإتقان الكلي = "), "متوسط إتقان الدروس الـ19 بالتساوي.")),
      h("li", null, icon("check"), h("span", null, h("strong", null, "دقة الإجابات = "), "نسبة الإجابات الصحيحة من مجموع الأسئلة التي أجبت عنها.")),
      h("li", null, icon("check"), h("span", null, h("strong", null, "التحدي التكاملي "), "يُحفظ أفضل نتيجة له ويُعرض منفصلًا، ولا يدخل في متوسط إتقان الدروس.")),
    ),
    integrative?.attempts > 0
      ? h(
          "div",
          { class: "legend-row" },
          h(
            "span",
            { class: "pill pill-teal tiny" },
            icon("trophy"),
            `التحدي التكاملي: أفضل نتيجة ${integrative.bestScore ?? "—"}% في ${integrative.attempts} ${integrative.attempts === 1 ? "محاولة" : "محاولات"}`,
          ),
        )
      : h(
          "p",
          { class: "small muted", style: { "margin-top": "0.6rem", "line-height": "1.8" } },
          "لم تجرّب التحدي التكاملي بعد؛ يفتح لك ربط الخلية والأجهزة والأمراض في تحدٍّ واحد بعد بناء الأساس.",
        ),
  );

  /* ------------------------------- Mistakes ------------------------------ */

  function mistakeCard(m) {
    const subject = subjectLookup.get(m.subjectId);
    const badge = subjectBadge(
      {
        titleAr: m.subjectTitleAr ?? subject?.titleAr ?? "مادة",
        color: subject?.color ?? "#0f665e",
        soft: subject?.soft ?? "#dff2ed",
      },
      true,
    );
    const wrongText = m.selectedOptions?.length ? m.selectedOptions.join("، ") : "لم تُسجَّل إجابة";
    const rightText = m.correctOptions?.length ? m.correctOptions.join("، ") : "—";
    return h(
      "article",
      { class: "mistake-card" },
      h(
        "div",
        { class: "mistake-head" },
        badge,
        h("span", { class: "pill pill-plain tiny" }, icon("quiz"), questionTypeLabel(m.type)),
        h("span", { class: "pill pill-plain tiny" }, icon("book"), m.setTitleAr),
        h("span", { class: "tiny muted", style: { "margin-inline-start": "auto" } }, formatDate(m.answeredAt)),
      ),
      h("div", { class: "mistake-prompt" }, richText(m.prompt)),
      h("div", { class: "mistake-row wrong" }, h("span", { class: "label" }, "إجابتك"), h("span", { class: "val" }, wrongText)),
      h("div", { class: "mistake-row right" }, h("span", { class: "label" }, "الإجابة الصحيحة"), h("span", { class: "val" }, rightText)),
      m.misconceptionLabel
        ? h(
            "div",
            { class: "feedback-misconception" },
            icon("alert"),
            h("span", null, h("strong", null, "الفكرة الشائعة: "), m.misconceptionLabel),
          )
        : null,
      h("div", { class: "mistake-expl" }, richBlocks(m.explanation)),
      h(
        "div",
        { class: "mistake-foot" },
        refLinks(m.refs),
        h("span", { class: "spacer" }),
        m.lessonSlug
          ? h(
              "a",
              { class: "link-arrow", href: `/lessons/${encodeURIComponent(m.lessonSlug)}` },
              icon("book"),
              "راجع الدرس",
            )
          : null,
        h(
          "a",
          { class: "link-arrow", href: `/quiz/${encodeURIComponent(m.setId)}` },
          icon("refresh"),
          "أعد الاختبار",
        ),
      ),
    );
  }

  const mistakesSection = h(
    "section",
    {
      class: "card progress-panel",
      id: "mistakes",
      "aria-labelledby": "mistakes-title",
      style: { "margin-top": "1.1rem", "scroll-margin-top": "92px" },
    },
    h(
      "div",
      { class: "chart-head" },
      h(
        "div",
        null,
        h("h2", { id: "mistakes-title" }, icon("refresh"), "دفتر الأخطاء"),
        h("small", null, "كل سؤال أخطأت فيه مع إجابتك والصحيحة والتفسير والفكرة الشائعة والمصادر — الأحدث أولًا."),
      ),
      mistakes?.length
        ? h("span", { class: "pill pill-danger tiny" }, icon("alert"), `${mistakes.length} ${mistakes.length === 1 ? "سؤال" : "أسئلة"}`)
        : null,
    ),
    mistakes?.length
      ? h("div", { class: "mistakes-list" }, mistakes.map(mistakeCard))
      : emptyState({
          iconName: "shield",
          title: "دفتر الأخطاء فارغ الآن",
          text: "عندما تخطئ في أي سؤال اختبار، سيُسجَّل هنا مع إجابتك والإجابة الصحيحة والتفسير والفكرة الشائعة والمصادر، لتتعلم من كل خطأ.",
          compact: true,
          action: h("a", { class: "btn btn-primary btn-sm", href: "/quizzes" }, icon("quiz"), "جرّب اختبارًا قصيرًا"),
        }),
  );

  /* ----------------------------- Lesson stats ---------------------------- */

  const completedCount = (lessonStats ?? []).filter((l) => l.completed).length;
  const lessonStatsSection = h(
    "section",
    { class: "card progress-panel", "aria-labelledby": "lesson-stats-title", style: { "margin-top": "1.1rem" } },
    h(
      "div",
      { class: "chart-head" },
      h(
        "div",
        null,
        h("h2", { id: "lesson-stats-title" }, icon("book"), "تقدّمك درسًا بدرس"),
        h("small", null, "19 درسًا في أربع مراحل — اضغط أي بطاقة لفتح الدرس ومراجعة شرحه."),
      ),
      h("span", { class: "pill pill-plain tiny" }, icon("check"), `${completedCount} / ${lessonStats?.length ?? 0} مكتمل`),
    ),
    h(
      "div",
      { class: "lesson-stats-grid" },
      (lessonStats ?? []).map((l) => {
        const subject = subjectLookup.get(l.subjectId);
        const styleVars = {
          "--subject": subject?.color ?? "#0f665e",
          "--subject-soft": subject?.soft ?? "#dff2ed",
        };
        return h(
          "a",
          {
            class: "lesson-stat-card",
            href: `/lessons/${encodeURIComponent(l.slug)}`,
            style: styleVars,
            title: `${l.titleAr} — الإتقان ${l.mastery}%${l.completed ? " • مكتمل" : ""}`,
          },
          h(
            "div",
            { class: "lesson-stat-top" },
            h("span", { class: "seq", "aria-hidden": "true" }, String(l.sequence).padStart(2, "0")),
            h("span", { class: "grow" }, l.titleAr),
            l.completed ? h("span", { class: "pill pill-ok tiny" }, icon("check"), "مكتمل") : null,
          ),
          h(
            "div",
            { class: "lesson-stat-bottom" },
            subjectBar(l.mastery, subject?.color, `إتقان درس ${l.titleAr}`),
            h("b", { title: "نسبة إتقان الدرس" }, `إتقان ${Math.round(l.mastery)}%`),
            scorePill(l.bestScore),
          ),
        );
      }),
    ),
  );

  /* --------------------------------- Page -------------------------------- */

  return h(
    "div",
    { class: "container page" },
    crumbs([
      { label: "لوحة التعلّم", href: "/dashboard" },
      { label: "لوحة التقدّم" },
    ]),
    overallCard,
    nextStepCard(nextStep),
    h(
      "div",
      { class: "cols-2 cols-2-wide" },
      h("div", { class: "stack" }, masteryPanel, trendPanel),
      h("div", { class: "stack" }, weakPanel, streakPanel, guidePanel),
    ),
    mistakesSection,
    lessonStatsSection,
    h(
      "p",
      { class: "small muted", style: { "margin-top": "1.2rem", "text-align": "center", "line-height": "1.8" } },
      `آخر تحديث للتحليلات: ${formatDate(generatedAt, true)} • صيغة الإتقان: ${formula}`,
    ),
  );
}
