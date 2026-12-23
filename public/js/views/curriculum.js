import { h, icon, pageHead, bar, lessonCountLabel } from "../ui.js";
import { apiGet } from "../api.js";
import { store } from "../store.js";
import { crumbs, lessonCard } from "./shared.js";

export async function curriculumView() {
  const data = await apiGet("/api/curriculum");
  const progress = data.progress;
  const allLessons = data.stages.flatMap((stage) => stage.lessons);
  const completedCount = progress
    ? allLessons.filter((lesson) => progress[lesson.slug]?.completed).length
    : 0;
  const masterySum = progress
    ? allLessons.reduce((sum, lesson) => sum + (progress[lesson.slug]?.mastery ?? 0), 0) /
      Math.max(1, allLessons.length)
    : 0;

  const overview = h(
    "section",
    { class: "card curriculum-overview", "aria-label": "ملخص التقدم في المنهج" },
    h(
      "div",
      { class: "co-progress" },
      progress
        ? [
            h(
              "div",
              { class: "co-progress-head" },
              h("span", null, "دروس أكملتها"),
              h("strong", null, `${completedCount} من ${data.totalLessons}`),
            ),
            bar(completedCount, {
              max: Math.max(1, data.totalLessons),
              tone: "primary",
              label: `أكملت ${completedCount} من ${data.totalLessons} درسًا`,
            }),
            h(
              "p",
              { class: "hint", style: { "margin-top": "0.45rem" } },
              `متوسط الإتقان التقديري: ${Math.round(masterySum)}% • الإتقان يجمع إكمال الدرس (40%) مع أفضل نتيجة اختبار (60%).`,
            ),
          ]
        : [
            h(
              "div",
              { class: "co-progress-head" },
              h("span", null, "تقدّمك غير محفوظ بعد"),
              h("strong", null, "ابدأ كزائر مجانًا"),
            ),
            h(
              "p",
              { class: "hint", style: { "line-height": "1.85" } },
              "سجّل الدخول بنقرة واحدة كزائر ليُحفظ تقدّمك في هذه الجلسة، أو أنشئ حساب طالب باسم مستخدم وكلمة مرور فقط. لا نطلب بريدًا إلكترونيًا ولا رقم هاتف.",
            ),
          ],
    ),
    h(
      "div",
      { class: "co-stats" },
      !progress
        ? h(
            "button",
            { class: "btn btn-accent btn-sm", type: "button", "data-guest-cta": "" },
            icon("sparkles"),
            "ابدأ كزائر",
          )
        : h("a", { class: "btn btn-primary btn-sm", href: "/dashboard" }, icon("compass"), "لوحة التعلّم"),
      h("span", { class: "pill pill-teal" }, icon("layers"), `${data.stages.length} مراحل`),
      h("span", { class: "pill" }, icon("book"), lessonCountLabel(data.totalLessons)),
      progress
        ? h("span", { class: "pill pill-gold" }, icon("target"), `الإتقان ${Math.round(masterySum)}%`)
        : null,
    ),
  );

  const jumpChips = h(
    "nav",
    { class: "chips-row", "aria-label": "الانتقال إلى مرحلة", style: { "margin-bottom": "1.65rem" } },
    data.stages.map((stage) => {
      const done = progress
        ? stage.lessons.filter((lesson) => progress[lesson.slug]?.completed).length
        : null;
      return h(
        "a",
        { class: "chip", href: `#stage-${stage.id}` },
        icon("layers"),
        `المرحلة ${stage.id}: ${stage.titleAr}`,
        done !== null ? h("span", { class: "tiny muted" }, ` (${done}/${stage.lessons.length})`) : null,
      );
    }),
  );

  const stages = data.stages.map((stage) => {
    const done = progress
      ? stage.lessons.filter((lesson) => progress[lesson.slug]?.completed).length
      : null;
    return h(
      "section",
      { class: "stage-block", id: `stage-${stage.id}`, "aria-labelledby": `stage-title-${stage.id}` },
      h(
        "div",
        { class: "stage-head" },
        h("span", { class: "stage-num", "aria-hidden": "true" }, String(stage.id)),
        h(
          "div",
          { class: "stage-info grow" },
          h("h2", { id: `stage-title-${stage.id}` }, stage.titleAr),
          h("span", { class: "stage-en en" }, stage.titleEn),
          h("p", null, stage.description),
          done !== null
            ? h(
                "div",
                { class: "chips-row", style: { "margin-top": "0.65rem" } },
                h(
                  "span",
                  { class: done === stage.lessons.length ? "pill pill-ok" : "pill pill-teal" },
                  icon(done === stage.lessons.length ? "check" : "layers"),
                  done === stage.lessons.length
                    ? "أكملت هذه المرحلة"
                    : `أكملت ${done} من ${stage.lessons.length} دروس`,
                ),
                h("a", { class: "link-arrow small", href: `/curriculum#stage-${stage.id + 1}` }, "المرحلة التالية", icon("arrowLeft")),
              )
            : null,
        ),
      ),
      h(
        "div",
        { class: "stage-lessons" },
        stage.lessons.map((lesson) => lessonCard(lesson, progress)),
      ),
    );
  });

  const subjectsPanel = h(
    "section",
    { class: "surface-panel section-gap", "aria-labelledby": "curriculum-subjects-title" },
    h(
      "div",
      { class: "panel-head" },
      h("h2", { id: "curriculum-subjects-title" }, icon("grid"), "تصفّح المنهج حسب المادة"),
      h("span", { class: "small muted" }, "كل مادة تجمع دروسها عبر المراحل"),
    ),
    h(
      "div",
      { class: "chips-row" },
      data.subjects.map((subject) =>
        h(
          "a",
          { class: "chip", href: `/subjects/${encodeURIComponent(subject.id)}` },
          icon(subject.icon),
          subject.titleAr,
          h("span", { class: "tiny muted" }, `(${subject.lessonCount})`),
        ),
      ),
    ),
    !store.user
      ? h(
          "p",
          { class: "hint", style: { "margin-top": "0.8rem" } },
          "يمكنك قراءة الدروس دون تسجيل، لكن إكمال الدروس والاختبارات يحتاج جلسة زائر أو حساب طالب.",
        )
      : null,
  );

  return h(
    "div",
    { class: "container page" },
    crumbs([{ label: "الرئيسية", href: "/" }, { label: "المنهج التدريجي" }]),
    pageHead({
      eyebrow: "المنهج التدريجي",
      title: "من الخلية إلى فهم المرض… خطوة بخطوة",
      text: `${data.stages.length} مراحل و${data.totalLessons} درسًا مترابطًا. ابدأ من الأساس، واكمل الدرس، ثم اختبر فهمك ليُبنى إتقانك على معنى لا على حفظ مؤقت.`,
      actions: [
        store.user
          ? h("a", { class: "btn btn-ghost", href: "/progress" }, icon("chart"), "لوحة تقدّمي")
          : null,
        h("a", { class: "btn btn-primary", href: "/quizzes" }, icon("quiz"), "بنك الاختبارات"),
      ],
    }),
    overview,
    jumpChips,
    h("div", { class: "stack-lg" }, stages),
    subjectsPanel,
  );
}
