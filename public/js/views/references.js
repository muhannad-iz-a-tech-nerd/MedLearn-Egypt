import { h, icon, pageHead, subjectBadge, evidenceBadge, subjectMedallion } from "../ui.js";
import { ensureReferences, fetchOverview } from "../api.js";
import { crumbs } from "./shared.js";

export async function referencesView() {
  const [references, overview] = await Promise.all([ensureReferences(), fetchOverview()]);
  const subjectMap = new Map((overview.subjects ?? []).map((s) => [s.id, s]));

  const cards = references.map((ref) =>
    h(
      "article",
      { class: "ref-card", id: ref.id, "aria-labelledby": `ref-title-${ref.id}` },
      h(
        "div",
        { class: "ref-head" },
        h("span", { class: "ref-id", "aria-label": `رمز المرجع ${ref.id}` }, ref.id),
        h(
          "div",
          { class: "ref-title-wrap" },
          h("div", { class: "ref-title-ltr", id: `ref-title-${ref.id}`, dir: "ltr", lang: "en" }, ref.title),
          h("div", { class: "ref-authors", dir: "ltr", style: { "text-align": "start" } }, ref.authors),
          h(
            "div",
            { class: "ref-meta" },
            [ref.edition, ref.year, ref.publisher].filter(Boolean).map((part, i) => [
              i > 0 ? h("span", { class: "dot-sep", "aria-hidden": "true" }, " • ") : null,
              h("span", { dir: "auto" }, part),
            ]),
          ),
        ),
      ),
      h("p", { class: "ref-note" }, ref.note),
      h(
        "div",
        { class: "ref-subjects" },
        (ref.subjects ?? []).map((id) => {
          const subject = subjectMap.get(id);
          return subject
            ? h("a", { href: `/subjects/${encodeURIComponent(id)}`, style: { "text-decoration": "none" }, "aria-label": `تصفّح مادة ${subject.titleAr}` }, subjectBadge(subject, true))
            : h("span", { class: "pill pill-plain tiny" }, id);
        }),
      ),
      ref.url
        ? h(
            "a",
            {
              class: "ref-link",
              href: ref.url,
              target: "_blank",
              rel: "noopener noreferrer",
              "data-external": "",
              "aria-label": `افتح ${ref.title} في نافذة جديدة`,
            },
            icon("external"),
            h("span", null, ref.url.replace(/^https?:\/\//, "")),
          )
        : h(
            "span",
            { class: "small muted", style: { display: "inline-flex", "align-items": "center", gap: "0.35rem", "margin-top": "0.15rem" } },
            icon("book"),
            "مرجع مطبوع — البيانات الببليوغرافية أعلاه كافية للوصول إليه في المكتبة.",
          ),
    ),
  );

  return h(
    "div",
    { class: "container page" },
    crumbs([
      { label: "الرئيسية", href: "/" },
      { label: "المراجع العلمية" },
    ]),
    pageHead({
      eyebrow: "المراجع العلمية",
      title: "مصادر حقيقية… لا أرقام بلا سند",
      text: `${references.length} مراجع علمية مختارة تستند إليها الدروس والأسئلة. كل درس يذكر رموز مصادره بجانب كل قسم، ويمكنك هنا قراءة البيانات الببليوغرافية الكاملة وفتح المصادر المفتوحة المتاحة.`,
      actions: [
        h("a", { class: "btn btn-ghost", href: "/curriculum" }, icon("book"), "تصفّح الدروس"),
        h("a", { class: "btn btn-ghost", href: "/about" }, icon("info"), "عن المنصة"),
      ],
    }),
    h(
      "div",
      { class: "refs-note", role: "note" },
      icon("shield"),
      h(
        "div",
        null,
        h("strong", null, "كيف نستخدم المراجع؟ "),
        "الشرح والأسئلة والرسوم في ميدليرن مصر محتوى أصلي صيغ خصيصًا للطلاب، والمراجع أدناه هي المصادر العلمية التي راجعنا عليها المفاهيم والمصطلحات. الكتب المدرسية الجامعية مثل Robbins وGuyton وAlberts مراجع معيارية؛ لم ننسخ نصوصها، بل استخدمناها للتحقق من الدقة العلمية. بعض التبسيطات التعليمية موسومة داخل الدروس بوسم «نموذج تبسيطي» للتمييز بينها وبين المعرفة العلمية الراسخة.",
      ),
    ),
    h("div", { class: "refs-grid" }, cards),
    h(
      "section",
      { class: "refs-legend", "aria-label": "دليل مستويات الأدلة العلمية" },
      h(
        "div",
        { class: "evidence-explainer" },
        h("h3", null, icon("shield"), "معرفة علمية راسخة"),
        h("p", null, "مفاهيم مستقرة في المراجع العلمية المذكورة، مثل تركيب الغشاء الفسيفسائي السائل، ودور ATP كمُدخِل للطاقة في الخلية، ومبدأ تضاعف DNA شبه المحافظ. نعرضها بثقة مع الإشارة إلى مراجعها."),
        h("div", { style: { "margin-top": "0.6rem" } }, evidenceBadge("established")),
      ),
      h(
        "div",
        { class: "evidence-explainer" },
        h("h3", null, icon("layers"), "نموذج تبسيطي"),
        h("p", null, "تشبيه أو رسم مبسّط يساعد على تصوّر فكرة معقدة، وليس وصفًا حرفيًا لكل التفاصيل. مثال: رسم الخلية بألوان وحدود واضحة لتسهيل التعرّف على العضيات. إذا احتجت الدقة الكاملة فارجع إلى المرجع المذكور."),
        h("div", { style: { "margin-top": "0.6rem" } }, evidenceBadge("model")),
      ),
    ),
    h(
      "div",
      { class: "back-row" },
      h("a", { class: "btn btn-primary", href: "/curriculum" }, icon("book"), "ابدأ من الدروس"),
      h("a", { class: "btn btn-ghost", href: "/quizzes" }, icon("quiz"), "اختبر فهمك"),
      h("a", { class: "btn btn-ghost", href: "/" }, icon("home"), "الرئيسية"),
    ),
    h(
      "p",
      { class: "small muted", style: { "margin-top": "1rem", "line-height": "1.8" } },
      "هل لاحظت خطأً علميًا؟ المحتوى تعليمي قابل للتحسين، ونرحّب بأي تصحيح يستند إلى مرجع علمي. يمكنك مراجعة منهجية الإتقان والخصوصية من صفحة «عن ميدليرن مصر».",
    ),
  );
}
