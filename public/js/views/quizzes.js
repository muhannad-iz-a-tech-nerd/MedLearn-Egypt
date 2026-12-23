import { h, icon, pageHead, scorePill, subjectMedallion, emptyState, formatShortDate, pluralAr } from "../ui.js";
import { apiGet, fetchOverview } from "../api.js";
import { store } from "../store.js";
import { crumbs } from "./shared.js";

function loginRedirect(target) {
  return `/login?next=${encodeURIComponent(target)}`;
}

export async function quizzesView() {
  const [quizData, overview] = await Promise.all([apiGet("/api/quizzes"), fetchOverview()]);
  const sets = quizData.sets ?? [];
  const subjects = overview.subjects ?? [];
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const quizHref = (id) => (store.user ? `/quiz/${encodeURIComponent(id)}` : loginRedirect(`/quiz/${encodeURIComponent(id)}`));

  const integrative = sets.find((s) => s.type === "integrative");
  let integrativeCard = null;
  if (integrative) {
    const st = integrative.stats;
    const inProgress = Boolean(st?.inProgressAttemptId);
    const hasBest = st && st.bestScore !== null && st.bestScore !== undefined;
    const cta = inProgress ? "أكمل التحدي الجاري" : hasBest ? "أعد التحدي التكاملي" : "ابدأ التحدي التكاملي";
    integrativeCard = h(
      "section",
      { class: "integrative-card", "aria-labelledby": "integrative-title" },
      h(
        "div",
        null,
        h("span", { class: "ic-label" }, icon("trophy"), "تحدٍّ يجمع كل المسارات"),
        h("h2", { id: "integrative-title" }, integrative.titleAr),
        h("p", null, integrative.description),
      ),
      h(
        "div",
        { class: "ic-side" },
        h(
          "div",
          { class: "ic-stats" },
          h("span", { class: "pill" }, icon("quiz"), `${integrative.questionCount} أسئلة`),
          hasBest ? h("span", { class: "pill" }, icon("target"), `أفضل نتيجة ${st.bestScore}%`) : null,
          st && st.completedCount > 0
            ? h("span", { class: "pill" }, icon("refresh"), `${st.completedCount} ${st.completedCount === 1 ? "محاولة" : "محاولات"}`)
            : null,
          inProgress ? h("span", { class: "pill" }, icon("clock"), "لديك محاولة جارية") : null,
          !store.user ? h("span", { class: "pill" }, icon("login"), "تحتاج جلسة زائر") : null,
        ),
        h(
          "a",
          { class: "btn btn-accent btn-lg", href: quizHref(integrative.id) },
          icon(inProgress ? "play" : "trophy"),
          cta,
        ),
      ),
    );
  }

  function quizCard(set) {
    const st = set.stats;
    const inProgress = Boolean(st?.inProgressAttemptId);
    const hasBest = st && st.bestScore !== null && st.bestScore !== undefined;
    const cta = inProgress ? "أكمل المحاولة" : hasBest ? "أعد المحاولة" : "ابدأ الاختبار";
    return h(
      "a",
      { class: "quiz-item", href: quizHref(set.id), style: { "text-decoration": "none" } },
      h(
        "div",
        { class: "quiz-item-top" },
        h("span", { class: "pill pill-teal tiny" }, icon("quiz"), `${set.questionCount} أسئلة`),
        inProgress
          ? h("span", { class: "pill pill-gold tiny" }, icon("clock"), "قيد الحل")
          : hasBest
            ? scorePill(st.bestScore)
            : h("span", { class: "score-pill score-pill-none" }, "لم يُختبر"),
      ),
      h("h3", null, set.titleAr),
      h("span", { class: "en small muted", dir: "ltr", style: { "text-align": "start" } }, set.titleEn),
      h("p", { class: "quiz-item-desc" }, set.description),
      h(
        "div",
        { class: "quiz-item-meta" },
        set.lessonTitleAr ? h("span", null, icon("book"), set.lessonTitleAr) : null,
        h("span", null, icon("library"), `${set.refs?.length ?? 0} مصادر`),
        st && st.completedCount > 0
          ? h("span", null, icon("refresh"), `${st.completedCount} ${st.completedCount === 1 ? "محاولة" : "محاولات"}`)
          : null,
      ),
      h(
        "div",
        { class: "quiz-item-cta" },
        h("span", { class: "go" }, icon(inProgress ? "play" : "quiz"), cta, icon("arrowLeft")),
        h(
          "span",
          { class: "stats" },
          st && st.lastCompletedAt ? `آخر محاولة ${formatShortDate(st.lastCompletedAt)}` : "تفسير فوري لكل إجابة",
        ),
      ),
    );
  }

  const groups = subjects
    .map((subject) => {
      const items = sets.filter((s) => s.type === "lesson" && s.subjectId === subject.id);
      if (!items.length) return null;
      const countLabel = items.length === 1 ? "اختبار واحد" : items.length === 2 ? "اختباران" : `${items.length} اختبارات`;
      return h(
        "section",
        { class: "quiz-group", "aria-labelledby": `quiz-group-${subject.id}` },
        h(
          "div",
          { class: "quiz-group-head" },
          subjectMedallion(subject, "sm"),
          h("h2", { class: "h3", id: `quiz-group-${subject.id}` }, subject.titleAr),
          h("span", { class: "en small muted", dir: "ltr" }, subject.titleEn),
          h("span", { class: "pill pill-plain tiny", style: { "margin-inline-start": "auto" } }, icon("quiz"), countLabel),
        ),
        h("div", { class: "quiz-grid" }, items.map(quizCard)),
      );
    })
    .filter(Boolean);

  // Any lesson quiz whose subject is somehow not in the overview list (defensive fallback).
  const known = new Set(subjects.map((s) => s.id));
  const leftovers = sets.filter((s) => s.type === "lesson" && !known.has(s.subjectId));
  if (leftovers.length) {
    groups.push(h("div", { class: "quiz-grid" }, leftovers.map(quizCard)));
  }

  const guestBanner = !store.user
    ? h(
        "div",
        { class: "guest-banner", role: "note", style: { "margin-bottom": "1.3rem" } },
        icon("info"),
        h(
          "div",
          { class: "grow" },
          h("strong", null, "الاختبارات تحتاج جلسة: "),
          "يمكنك استعراض بنك الاختبارات الآن، ولبدء أي اختبار سجّل الدخول كزائر بنقرة واحدة (دون بريد إلكتروني) أو بحساب طالب ليُحفظ تقدّمك ومحاولاتك.",
        ),
        h("a", { class: "btn btn-primary btn-sm", href: loginRedirect("/quizzes") }, icon("login"), "دخول / زائر"),
      )
    : null;

  return h(
    "div",
    { class: "container page" },
    crumbs([
      { label: "الرئيسية", href: "/" },
      { label: "بنك الاختبارات" },
    ]),
    pageHead({
      eyebrow: "بنك الاختبارات",
      title: "اختبر فهمك… وتعلّم من كل إجابة",
      text: `${sets.reduce((sum, s) => sum + (s.questionCount ?? 0), 0)} سؤالاً موزعة على ${sets.filter((s) => s.type === "lesson").length} اختبارًا قصيرًا لكل درس، وتحدٍّ تكاملي يجمع المسار كله. كل إجابة تحصل على تفسير فوري، والفكرة الشائعة وراء الخطأ، ومراجعها.`,
      actions: [
        store.user
          ? h("a", { class: "btn btn-ghost", href: "/progress" }, icon("chart"), "لوحة تقدّمي")
          : null,
        h("a", { class: "btn btn-primary", href: "/curriculum" }, icon("book"), "راجع الدروس أولًا"),
      ],
    }),
    guestBanner,
    integrativeCard,
    h("div", { class: "stack-lg" }, groups.length ? groups : emptyState({
      iconName: "quiz",
      title: "لا توجد اختبارات متاحة الآن",
      text: "عد إلى المنهج لاستكشاف الدروس، وستجد أسئلة كل درس في صفحته.",
      action: h("a", { class: "btn btn-primary btn-sm", href: "/curriculum" }, "المنهج التدريجي"),
    })),
    h(
      "p",
      { class: "quiz-list-note" },
      icon("info"),
      h(
        "span",
        null,
        "كل اختبار قصير (3 أسئلة لاختبارات الدروس، و8 حالات للتحدي التكاملي) ويُصحَّح على الخادم. يمكنك إعادة المحاولة كما تشاء؛ أفضل نتيجة هي التي تدخل في حساب الإتقان. ",
        !store.user
          ? "أنت تتصفح كزائر غير مسجّل، لذا لن تُحفظ المحاولات قبل بدء جلسة."
          : "محاولاتك محفوظة في حسابك، والمحاولة غير المكتملة تُستأنف من حيث توقفت.",
      ),
    ),
  );
}
