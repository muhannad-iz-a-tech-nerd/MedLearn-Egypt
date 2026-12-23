import { h, icon, pageHead } from "../ui.js";
import { fetchOverview } from "../api.js";
import { store } from "../store.js";
import { crumbs, labThumb } from "./shared.js";

const LAB_PATHS = { cell: "/labs/cell", body: "/labs/body", microscope: "/labs/microscope" };
const TONES = [
  { color: "#0c736b", soft: "#dff2ed" },
  { color: "#b25a2c", soft: "#fbeadf" },
  { color: "#67752d", soft: "#eef1dc" },
];

const GUIDES = [
  {
    iconName: "eye",
    title: "١. لاحِظ واسأل",
    text: "اقرأ الرسم بهدوء قبل الضغط على أي جزء. اسأل نفسك: ما اسم هذا الجزء؟ وما وظيفته؟ ولماذا يبدو بهذا الشكل؟",
    href: "/curriculum",
    linkLabel: "ابدأ من الدرس المناسب",
  },
  {
    iconName: "target",
    title: "٢. اضغط واستكشف",
    text: "كل جزء قابل للنقر أو الوصول بلوحة المفاتيح. ستظهر بطاقة معلومات مع مصطلحات عربية وإنجليزية وتلميح للتفكير.",
    href: "/tutor",
    linkLabel: "اسأل المعلّم السقراطي",
  },
  {
    iconName: "quiz",
    title: "٣. اربط بالدرس واختبر فهمك",
    text: "بعد الاستكشاف ارجع إلى الدرس المرتبط ثم جرّب أسئلته. المختبر يبني التصوّر، والأسئلة تثبّت الفهم.",
    href: "/quizzes",
    linkLabel: "اذهب إلى الاختبارات",
  },
];

export async function labsView() {
  const overview = await fetchOverview();
  const labs = overview.labs ?? [];

  const cards = h(
    "div",
    { class: "lab-grid" },
    labs.map((lab, index) => {
      const tone = TONES[index % TONES.length];
      return h(
        "a",
        {
          class: "card card-hover lab-card",
          href: LAB_PATHS[lab.id] ?? "/labs",
          style: { "--subject": tone.color, "--subject-soft": tone.soft },
        },
        h("div", { class: "lab-preview" }, h("div", { class: "lab-thumb", html: labThumb(lab.id) })),
        h(
          "div",
          { class: "lab-card-body" },
          h("div", { class: "chips-row" }, h("span", { class: "subject-badge", style: { "--subject": tone.color, "--subject-soft": tone.soft } }, "مختبر تفاعلي")),
          h("h3", null, lab.titleAr),
          h("span", { class: "en small muted", dir: "ltr", style: { "text-align": "start" } }, lab.titleEn),
          h("p", null, lab.description),
          h("span", { class: "link-arrow" }, "ادخل المختبر", icon("arrowLeft")),
        ),
      );
    }),
  );

  const guideCards = h(
    "div",
    { class: "lab-grid" },
    GUIDES.map((g) =>
      h(
        "article",
        { class: "lab-mini-card" },
        h("span", { class: "empty-icon", style: { width: "44px", height: "44px", "border-radius": "13px", "margin-bottom": "0.45rem" } }, icon(g.iconName)),
        h("h3", null, g.title),
        h("p", null, g.text),
        h("a", { class: "link-arrow small", href: g.href, style: { "margin-top": "0.55rem" } }, g.linkLabel, icon("arrowLeft")),
      ),
    ),
  );

  return h(
    "div",
    { class: "container page" },
    crumbs([
      { label: "الرئيسية", href: "/" },
      { label: "المختبرات التفاعلية" },
    ]),
    pageHead({
      eyebrow: "المختبرات التفاعلية",
      title: "تعلّم بيديك… شاهد، اضغط، وقارن",
      text: "ثلاثة مختبرات أصلية تعمل داخل المتصفح دون أي إضافات خارجية: خلية حيوانية ونباتية، ومستكشف لأجهزة الجسم الخمسة، ومجهر افتراضي. كل رسم مصنوع خصيصًا لميدليرن مصر بـSVG.",
      actions: [
        h("a", { class: "btn btn-ghost", href: "/curriculum" }, icon("book"), "الدروس المرتبطة"),
        store.user
          ? h("a", { class: "btn btn-primary", href: "/progress" }, icon("chart"), "لوحة تقدّمي")
          : h("button", { class: "btn btn-accent", type: "button", "data-guest-cta": "" }, icon("sparkles"), "ابدأ كزائر"),
      ],
    }),
    cards,
    h(
      "section",
      { class: "surface-panel section-gap" },
      h(
        "div",
        { class: "panel-head" },
        h("h2", null, icon("flask"), "كيف تجعل من المختبر خطوة تعلّم حقيقية؟"),
        h("span", { class: "small muted" }, "ثلاث خطوات قصيرة قبل الاختبار"),
      ),
      guideCards,
      h(
        "div",
        { class: "refs-note", style: { "margin-top": "1.1rem", "margin-bottom": "0" } },
        icon("info"),
        h(
          "span",
          null,
          "شفافية علمية: كل الرسوم هنا رسوم تعليمية مبسّطة صُنعت داخل المشروع بـSVG، وليست صورًا مجهرية أو تشريحية حقيقية. الغرض منها بناء تصوّر أولي صحيح يساعدك على قراءة الدروس والمراجع.",
        ),
      ),
    ),
  );
}
