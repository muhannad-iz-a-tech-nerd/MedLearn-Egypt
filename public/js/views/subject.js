import { h, icon, setSubjectVars, subjectMedallion, emptyState } from "../ui.js";
import { apiGet } from "../api.js";
import { store } from "../store.js";
import { crumbs, lessonCard, missingBlock } from "./shared.js";

const STAGE_NOTE = [
  "",
  "الأساس الجزيئي والخلوي",
  "الطاقة والتخصص والتنوع",
  "أجهزة الجسم المتكاملة",
  "التكامل السريري: فهم المرض",
];

export async function subjectView(ctx) {
  const data = await apiGet("/api/curriculum");
  const subject = data.subjects.find((s) => s.id === ctx.params.id);
  if (!subject) {
    return missingBlock({
      title: "هذه المادة غير موجودة",
      message: "ربما تغيّر الرابط أو أن اسم المادة غير صحيح. يمكنك العودة إلى المنهج لاختيار مادة من المواد الست.",
    });
  }
  ctx.setTitle(`${subject.titleAr} — ${subject.titleEn}`);

  const lessons = subject.lessons ?? [];
  const progress = data.progress;
  const completedCount = progress ? lessons.filter((l) => progress[l.slug]?.completed).length : 0;
  const masteryAvg = progress && lessons.length
    ? lessons.reduce((sum, l) => sum + (progress[l.slug]?.mastery ?? 0), 0) / lessons.length
    : 0;
  const firstLesson = lessons[0] ?? null;
  const lastLesson = lessons[lessons.length - 1] ?? null;

  // Group this subject's lessons by stage while preserving curriculum order.
  const stageGroups = [];
  for (const lesson of lessons) {
    let group = stageGroups.find((g) => g.stage === lesson.stage);
    if (!group) {
      group = { stage: lesson.stage, titleAr: lesson.stageTitleAr || STAGE_NOTE[lesson.stage] || `المرحلة ${lesson.stage}`, lessons: [] };
      stageGroups.push(group);
    }
    group.lessons.push(lesson);
  }

  const hero = setSubjectVars(
    h(
      "section",
      { class: "subject-hero" },
      h(
        "div",
        { class: "subject-hero-top" },
        subjectMedallion(subject, "lg"),
        h(
          "div",
          { class: "subject-hero-title" },
          h("h1", null, subject.titleAr),
          h("span", { class: "en", dir: "ltr" }, subject.titleEn),
          h("p", null, subject.description),
        ),
      ),
      h(
        "div",
        { class: "subject-hero-pills" },
        h("span", { class: "pill pill-teal" }, icon("book"), `${lessons.length} ${lessons.length === 1 ? "درس" : lessons.length === 2 ? "درسان" : "دروس"}`),
        h("span", { class: "pill" }, icon("layers"), `${stageGroups.length} ${stageGroups.length === 1 ? "مرحلة" : "مراحل"} في المسار`),
        subject.tagline ? h("span", { class: "pill pill-gold" }, icon("sparkles"), subject.tagline) : null,
        progress
          ? h("span", { class: "pill pill-ok" }, icon("check"), `أكملت ${completedCount} من ${lessons.length}`)
          : h("span", { class: "pill pill-plain" }, icon("lock"), "تقدّمك غير محفوظ بعد"),
      ),
    ),
    { color: subject.color, soft: subject.soft },
  );

  const lessonsColumn = h(
    "div",
    { class: "stack-md", style: { display: "flex", "flex-direction": "column", gap: "1.4rem" } },
    stageGroups.map((group) =>
      h(
        "section",
        null,
        h(
          "div",
          { class: "row-between", style: { "margin-bottom": "0.65rem" } },
          h(
            "h2",
            { class: "h3", style: { display: "flex", "align-items": "center", gap: "0.45rem" } },
            h("span", { class: "pill pill-teal" }, `المرحلة ${group.stage}`),
            group.titleAr,
          ),
          h("span", { class: "small muted" }, `${group.lessons.length} ${group.lessons.length === 1 ? "درس" : "دروس"}`),
        ),
        h(
          "div",
          { class: "stage-lessons" },
          group.lessons.map((lesson) => lessonCard(lesson, progress, { cta: "افتح الدرس" })),
        ),
      ),
    ),
    lessons.length === 0
      ? emptyState({
          iconName: "book",
          title: "لا توجد دروس في هذه المادة بعد",
          text: "نعمل على إضافة دروس جديدة. يمكنك استكشاف بقية المواد في المنهج.",
          action: h("a", { class: "btn btn-primary btn-sm", href: "/curriculum" }, "العودة إلى المنهج"),
        })
      : null,
  );

  const side = h(
    "aside",
    { class: "subject-side", "aria-label": "معلومات إضافية عن المادة" },
    h(
      "section",
      { class: "card card-pad" },
      h("h2", { class: "h4", style: { display: "flex", "align-items": "center", gap: "0.4rem", "margin-bottom": "0.3rem" } }, icon("target", "primary"), "ماذا ستتقن في هذه المادة؟"),
      h(
        "ul",
        { class: "outcome-list" },
        (subject.outcomes ?? []).map((outcome) => h("li", null, icon("check"), h("span", null, outcome))),
      ),
    ),
    h(
      "section",
      { class: "card card-pad", style: { "--subject": subject.color, "--subject-soft": subject.soft } },
      h("h2", { class: "h4", style: { display: "flex", "align-items": "center", gap: "0.4rem", "margin-bottom": "0.35rem" } }, icon("compass", "primary"), progress ? "تقدّمك في المادة" : "ابدأ من هنا"),
      progress
        ? [
            h(
              "p",
              { class: "small", style: { color: "var(--ink-2)", "line-height": "1.85" } },
              `أكملت ${completedCount} من ${lessons.length} دروس، ومتوسط الإتقان التقديري في المادة ${Math.round(masteryAvg)}%.`,
            ),
            h(
              "div",
              { class: "subject-stat-row", style: { "margin-top": "0.75rem" } },
              h("a", { class: "btn btn-primary btn-sm grow", href: "/progress" }, icon("chart"), "لوحة تقدّمي"),
              h("a", { class: "btn btn-ghost btn-sm grow", href: "/quizzes" }, icon("quiz"), "الاختبارات"),
            ),
          ]
        : [
            h(
              "p",
              { class: "small", style: { color: "var(--ink-2)", "line-height": "1.85" } },
              "يمكنك قراءة أي درس الآن مجانًا. سجّل الدخول كزائر بنقرة واحدة أو أنشئ حساب طالب ليُحفظ تقدّمك وإتقانك.",
            ),
            h(
              "div",
              { class: "subject-stat-row", style: { "margin-top": "0.75rem" } },
              h("button", { class: "btn btn-accent btn-sm grow", type: "button", "data-guest-cta": "" }, icon("sparkles"), "ابدأ كزائر"),
            ),
          ],
      firstLesson
        ? h(
            "a",
            { class: "btn btn-outline-primary btn-sm", style: { width: "100%", "margin-top": "0.55rem" }, href: `/lessons/${encodeURIComponent(firstLesson.slug)}` },
            icon("play"),
            `ابدأ بالدرس 01: ${firstLesson.titleAr}`,
          )
        : null,
    ),
    h(
      "section",
      { class: "card card-pad" },
      h("h2", { class: "h4", style: { display: "flex", "align-items": "center", gap: "0.4rem", "margin-bottom": "0.55rem" } }, icon("grid", "primary"), "مواد أخرى في المنهج"),
      h(
        "div",
        { class: "related-list" },
        data.subjects
          .filter((s) => s.id !== subject.id)
          .map((other) =>
            h(
              "a",
              { class: "related-link", href: `/subjects/${encodeURIComponent(other.id)}`, style: { "--subject": other.color } },
              subjectMedallion(other, "sm"),
              other.titleAr,
              h("small", null, `${other.lessons?.length ?? other.lessonCount ?? 0} دروس`),
            ),
          ),
      ),
    ),
  );

  return setSubjectVars(
    h(
      "div",
      { class: "container page" },
      crumbs([
        { label: "الرئيسية", href: "/" },
        { label: "المنهج", href: "/curriculum" },
        { label: subject.titleAr },
      ]),
      hero,
      h("div", { class: "subject-grid" }, lessonsColumn, side),
      lastLesson
        ? h(
            "p",
            { class: "small muted", style: { "text-align": "center", "margin-top": "1.6rem", "line-height": "1.8" } },
            "كل درس يُبنى على ما قبله. إذا شعرت أن درسًا يحتاج تثبيتًا، عُد إليه بعد الاختبار — فالإتقان رحلة قصيرة كل يوم.",
          )
        : null,
    ),
    { color: subject.color, soft: subject.soft },
  );
}
