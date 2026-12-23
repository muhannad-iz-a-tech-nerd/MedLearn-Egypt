import { h, icon, emptyState, scorePill, formatDate, formatShortDate } from "../ui.js";
import { radialGauge, subjectBars } from "../charts.js";
import { fetchAnalytics, fetchOverview } from "../api.js";
import { store, gradeLabel } from "../store.js";

function nextStepHref(step) {
  if (!step) return "/curriculum";
  if (step.type === "lesson" && step.lessonSlug) return `/lessons/${encodeURIComponent(step.lessonSlug)}`;
  if (step.setId) return `/quiz/${encodeURIComponent(step.setId)}`;
  return "/quizzes";
}

function nextStepIcon(step) {
  if (!step) return "compass";
  if (step.type === "lesson") return "book";
  if (step.type === "integrative") return "trophy";
  if (step.type === "review") return "refresh";
  return "quiz";
}

function nextStepLabel(step) {
  if (!step) return "ابدأ الآن";
  if (step.type === "lesson") return "افتح الدرس";
  if (step.type === "integrative") return "ابدأ التحدي التكاملي";
  if (step.type === "review") return "اختبر فهمك";
  return "ابدأ الاختبار";
}

export function nextStepCard(step) {
  if (!step) return null;
  return h(
    "section",
    { class: "next-step-card", "aria-label": "خطوتك التالية" },
    h(
      "div",
      { class: "next-step-main" },
      h("span", { class: "next-step-label" }, icon("compass"), "خطوتك التالية"),
      h("h2", { class: "next-step-title" }, step.titleAr),
      step.subtitleAr ? h("div", { class: "next-step-sub" }, step.subtitleAr) : null,
      h("p", { class: "next-step-reason" }, step.reasonAr),
    ),
    h(
      "div",
      { class: "next-step-actions" },
      h("a", { class: "btn btn-white", href: nextStepHref(step) }, icon(nextStepIcon(step)), nextStepLabel(step)),
    ),
  );
}

export async function dashboardView() {
  const [analytics, overview] = await Promise.all([fetchAnalytics(), fetchOverview()]);
  const user = store.user;
  const { overall, subjects, streak, nextStep, recentLessons, weakConcepts } = analytics;
  const subjectMap = new Map(overview.subjects.map((s) => [s.id, s]));
  const firstName = (user?.displayName || "").trim() || "طالبنا العزيز";

  const hero = h(
    "section",
    { class: "card dash-hero" },
    h(
      "div",
      { class: "dash-hero-main" },
      h("span", { class: "eyebrow" }, "لوحة التعلّم"),
      h("h1", { class: "dash-greeting" }, `أهلًا بك، ${firstName}`),
      h(
        "p",
        { class: "dash-lead" },
        store.isGuest
          ? "أنت تستكشف ميدليرن مصر كزائر. كل ما تنجزه الآن محفوظ في جلستك، ويمكنك ترقيتها إلى حساب طالب في أي وقت دون فقدان تقدّمك."
          : `${user?.grade ? gradeLabel(user.grade) + " • " : ""}خطتك تتكيّف مع تقدّمك: اقرأ الدرس التالي، اختبر فهمك، وراجع أخطاءك بهدوء. التعلّم رحلة قصيرة كل يوم.`,
      ),
      store.isGuest
        ? h(
            "div",
            { class: "landing-callout", style: { "margin-top": "0.9rem" } },
            icon("sparkles"),
            h("span", { class: "grow" }, h("strong", null, "احفظ تقدّمك دائمًا: "), "أنشئ حساب طالب باسم مستخدم وكلمة مرور فقط — دون بريد إلكتروني أو رقم هاتف."),
            h("a", { class: "btn btn-primary btn-sm", href: "/register" }, "أنشئ حسابًا طالبًا"),
          )
        : null,
      h(
        "div",
        { class: "dash-hero-actions" },
        h("a", { class: "btn btn-primary", href: nextStepHref(nextStep) }, icon(nextStepIcon(nextStep)), nextStepLabel(nextStep)),
        h("a", { class: "btn btn-ghost", href: "/progress" }, icon("chart"), "لوحة تقدّمي"),
        h("a", { class: "btn btn-link", href: "/curriculum" }, "تصفّح كل الدروس", icon("arrowLeft")),
      ),
    ),
    h(
      "div",
      { class: "dash-hero-gauge" },
      radialGauge({ value: overall.mastery, size: 148, label: "الإتقان الكلي", ariaLabel: "نسبة الإتقان الكلية" }),
      h("strong", null, overall.mastery >= 80 ? "إتقان ممتاز" : overall.mastery >= 50 ? "على الطريق الصحيح" : overall.mastery > 0 ? "بداية جيدة" : "ابدأ رحلتك"),
      h("small", null, "متوسط إتقان الدروس"),
    ),
  );

  const kpis = h(
    "div",
    { class: "kpi-grid" },
    [
      { iconName: "book", value: `${overall.lessonsCompleted}`, small: `/ ${overall.lessonsTotal}`, label: "دروس مكتملة", tone: { "--tone": "#0c736b", "--tone-soft": "#dff2ed" } },
      { iconName: "target", value: overall.averageScore === null ? "—" : `${overall.averageScore}%`, label: "متوسط أفضل نتائج الاختبارات", tone: { "--tone": "#b25a2c", "--tone-soft": "#fbeadf" } },
      { iconName: "quiz", value: overall.accuracy === null ? "—" : `${overall.accuracy}%`, label: `دقة الإجابات (${overall.questionsAnswered} سؤالًا)`, tone: { "--tone": "#2f6ea5", "--tone-soft": "#e4eef8" } },
      { iconName: "flame", value: `${streak.current}`, small: streak.current === 1 ? "يوم" : "أيام", label: "سلسلة النشاط اليومية", tone: { "--tone": "#a67116", "--tone-soft": "#fbf0d5" } },
    ].map((k) =>
      h(
        "div",
        { class: "kpi", style: k.tone },
        h("span", { class: "kpi-icon" }, icon(k.iconName)),
        h(
          "div",
          { class: "grow" },
          h("div", { class: "kpi-value" }, k.value, k.small ? h("small", null, ` ${k.small}`) : null),
          h("div", { class: "kpi-label" }, k.label),
        ),
      ),
    ),
  );

  const recentPanel = h(
    "section",
    { class: "surface-panel" },
    h(
      "div",
      { class: "panel-head" },
      h("h2", null, icon("clock"), "أكمل من حيث توقفت"),
      recentLessons.length ? h("a", { class: "link-arrow", href: "/curriculum" }, "كل الدروس", icon("arrowLeft")) : null,
    ),
    recentLessons.length
      ? h(
          "div",
          { class: "recent-list" },
          recentLessons.map((lesson) => {
            const subject = subjectMap.get(lesson.subjectId);
            return h(
              "a",
              {
                class: "recent-item",
                href: `/lessons/${encodeURIComponent(lesson.slug)}`,
                style: { "--subject": subject?.color ?? "#0c736b", "--subject-soft": subject?.soft ?? "#dff2ed" },
              },
              h("span", { class: "recent-icon" }, icon(subject?.icon ?? "book")),
              h(
                "span",
                { class: "recent-main" },
                h("strong", null, lesson.titleAr),
                h("small", null, `${lesson.status === "completed" ? "مكتمل" : "قيد التعلّم"} • آخر زيارة ${formatShortDate(lesson.lastViewedAt) || "الآن"}`),
              ),
              h(
                "span",
                { class: "recent-side" },
                lesson.bestScore !== null ? scorePill(lesson.bestScore) : h("span", { class: "pill pill-plain tiny" }, "لم يُختبر"),
                icon("chevronLeft", "muted"),
              ),
            );
          }),
        )
      : emptyState({
          iconName: "book",
          title: "لم تفتح أي درس بعد",
          text: "ابدأ بالدرس الأول في المسار التدريجي، ثم عُد هنا لتجد آخر دروسك دائمًا في متناول يدك.",
          compact: true,
          action: h("a", { class: "btn btn-primary btn-sm", href: nextStepHref(nextStep) }, icon("play"), nextStepLabel(nextStep)),
        }),
  );

  const masteryPanel = h(
    "section",
    { class: "surface-panel" },
    h(
      "div",
      { class: "panel-head" },
      h("h2", null, icon("chart"), "الإتقان حسب المادة"),
      h("a", { class: "link-arrow", href: "/progress", icon: undefined }, "التفاصيل", icon("arrowLeft")),
    ),
    h("div", { class: "chart-wrap" }, subjectBars({
      items: subjects.map((s) => ({ label: s.titleAr, value: s.mastery, color: s.color })),
      ariaLabel: "نسبة الإتقان في كل مادة",
    })),
    h(
      "div",
      { class: "legend-row" },
      h("span", { class: "legend-item" }, "الإتقان = 40% لإكمال الدرس + 60% لأفضل نتيجة اختبار"),
    ),
  );

  const sideCol = h(
    "div",
    { class: "dash-col" },
    h(
      "section",
      { class: "surface-panel" },
      h("div", { class: "panel-head" }, h("h2", null, icon("flame"), "إيقاعك اليومي")),
      h(
        "div",
        { class: "mini-streak" },
        h("span", { class: "flame" }, icon("flame")),
        h(
          "span",
          null,
          streak.activeToday ? "نشطت اليوم — أحسنت! " : "لم تسجّل نشاطًا اليوم بعد. ",
          `أطول سلسلة لك ${streak.longest} ${streak.longest === 1 ? "يوم" : "أيام"}، ونشاطك يُحسب بتوقيت القاهرة.`,
        ),
      ),
    ),
    h(
      "section",
      { class: "surface-panel" },
      h("div", { class: "panel-head" }, h("h2", null, icon("sparkles"), "المفاهيم التي تحتاج انتباهًا")),
      weakConcepts.length
        ? [
            h(
              "div",
              { class: "weak-chips" },
              weakConcepts.slice(0, 5).map((c) => h("span", { class: "weak-chip" }, c.labelAr, h("b", null, `×${c.count}`))),
            ),
            h(
              "p",
              { class: "small muted", style: { "margin-top": "0.65rem", "line-height": "1.8" } },
              "تظهر هنا المفاهيم التي أخطأت فيها في الاختبارات. راجع الدرس المرتبط ثم أعد المحاولة.",
            ),
            h("a", { class: "link-arrow", href: "/progress#mistakes", style: { "margin-top": "0.5rem" } }, "افتح دفتر الأخطاء", icon("arrowLeft")),
          ]
        : h("p", { class: "small muted", style: { "line-height": "1.85" } }, "لا توجد أخطاء مسجّلة بعد. كل خطأ مستقبلي سيظهر هنا مع تفسيره ليصبح نقطة قوة."),
    ),
    h(
      "section",
      { class: "surface-panel" },
      h("div", { class: "panel-head" }, h("h2", null, icon("compass"), "اختصارات سريعة")),
      h(
        "div",
        { class: "quick-links" },
        [
          { href: "/quizzes", iconName: "quiz", title: "بنك الاختبارات", sub: `${analytics.overall.quizzesCompleted} اختبارًا مكتملًا` },
          { href: "/tutor", iconName: "chat", title: "المعلّم السقراطي", sub: "تعلّم بالسؤال" },
          { href: "/labs", iconName: "flask", title: "المختبرات", sub: "3 مختبرات تفاعلية" },
          { href: "/references", iconName: "library", title: "المراجع", sub: `${overview.stats.references} مراجع علمية` },
        ].map((q) =>
          h(
            "a",
            { class: "quick-link", href: q.href },
            h("span", { class: "quick-icon" }, icon(q.iconName)),
            h("strong", null, q.title),
            h("small", null, q.sub),
          ),
        ),
      ),
    ),
  );

  return h(
    "div",
    { class: "container page" },
    hero,
    nextStepCard(nextStep),
    kpis,
    h("div", { class: "dash-grid" }, h("div", { class: "dash-col" }, recentPanel, masteryPanel), sideCol),
    h(
      "p",
      { class: "small muted", style: { "margin-top": "1.2rem", "text-align": "center", "line-height": "1.8" } },
      `آخر تحديث للتحليلات: ${formatDate(analytics.generatedAt, true)} • صيغة الإتقان: ${analytics.formula}`,
    ),
  );
}
