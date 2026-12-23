import { h, icon, pageHead, subjectMedallion, subjectBadge } from "../ui.js";
import { fetchOverview } from "../api.js";
import { store } from "../store.js";
import { crumbs } from "./shared.js";

function tick(text) {
  return h("li", null, icon("check"), h("span", null, text));
}

export async function aboutView() {
  const overview = await fetchOverview();
  const { stats } = overview;
  const subjects = overview.subjects ?? [];

  const hero = h(
    "section",
    { class: "about-hero" },
    h("span", { class: "eyebrow" }, "عن ميدليرن مصر"),
    h("h1", null, "منصة مصرية أصلية… من الخلية إلى فهم الحياة"),
    h(
      "p",
      null,
      "ميدليرن مصر منصة تعليمية عربية أولًا للطلاب في المرحلة الثانوية وما بعدها، تشرح علم الخلية والكيمياء الحيوية والتشريح والفسيولوجيا والأحياء الدقيقة وعلم الأمراض في مسار متدرّج من أربع مراحل. فكرتها بسيطة: أن تفهم كيف يعمل الجسم قبل أن تدرس كيف يختل، وأن تجد التفسير حين تخطئ.",
    ),
    h(
      "div",
      { class: "about-hero-pills" },
      h("span", { class: "pill" }, icon("globe"), "عربي أولًا بمصطلحات إنجليزية"),
      h("span", { class: "pill" }, icon("shield"), "بدون بريد إلكتروني أو رقم هاتف"),
      h("span", { class: "pill" }, icon("check"), "بدون إعلانات"),
      h("span", { class: "pill" }, icon("layers"), "يعمل محليًا دون خدمات خارجية"),
    ),
    h(
      "div",
      { class: "about-hero-actions" },
      store.user
        ? h("a", { class: "btn btn-accent btn-lg", href: "/dashboard" }, icon("compass"), "اذهب إلى لوحة التعلّم")
        : h("button", { class: "btn btn-accent btn-lg", type: "button", "data-guest-cta": "" }, icon("sparkles"), "جرّب الآن كزائر"),
      h("a", { class: "btn btn-outline-light btn-lg", href: "/curriculum" }, icon("book"), "استكشف المنهج"),
      h("a", { class: "btn btn-outline-light btn-lg", href: "/references" }, icon("library"), "المراجع العلمية"),
    ),
  );

  const award = h(
    "section",
    { class: "award-card", "aria-label": "مشاركة المسابقة" },
    h("span", { class: "award-medal" }, icon("award")),
    h(
      "div",
      { class: "award-copy" },
      h("h2", null, "أُعدّت للمشاركة في جائزة الدولة للمبدع الصغير 2027"),
      h(
        "p",
        null,
        "فئة الأعمال والمواقع الإلكترونية — نسخة تجريبية عامة للتحكيم. كل عناصر المشروع (المحتوى، الكود، الرسوم، الهوية البصرية) صُمّمت خصيصًا لهذا العمل، والمراجع العلمية المذكورة مصادر حقيقية للتحقق من الدقة.",
      ),
    ),
  );

  const grid = h(
    "div",
    { class: "about-grid" },
    h(
      "article",
      { class: "card about-card" },
      h("h2", null, icon("sparkles"), "ماذا يقدّم ميدليرن مصر؟"),
      h(
        "p",
        null,
        `${stats.lessons} درسًا تفاعليًا في ${stats.stages} مراحل و${stats.subjects} مواد مترابطة، مع ${stats.questions} سؤالًا بتفسير فوري، و${stats.labs} مختبرات تفاعلية، ومعلّم سقراطي محلي يغطي ${stats.tutorConceptIds ?? overview.tutorConceptCount} مفهومًا أساسيًا، ولوحة إتقان شفافة.`,
      ),
      h(
        "div",
        { class: "stats-inline" },
        h("span", { class: "pill pill-teal" }, icon("book"), `${stats.lessons} درسًا`),
        h("span", { class: "pill pill-teal" }, icon("quiz"), `${stats.questions} سؤالًا`),
        h("span", { class: "pill pill-gold" }, icon("flask"), `${stats.labs} مختبرات`),
        h("span", { class: "pill pill-gold" }, icon("chat"), `${overview.tutorConceptCount} مفهومًا للمعلّم`),
        h("span", { class: "pill" }, icon("library"), `${stats.references} مراجع`),
      ),
      h(
        "a",
        { class: "link-arrow", href: "/dashboard", style: { "margin-top": "0.85rem" } },
        "افتح لوحة التعلّم",
        icon("arrowLeft"),
      ),
    ),
    h(
      "article",
      { class: "card about-card" },
      h("h2", null, icon("target"), "فلسفة التعلّم: الفهم قبل الحفظ"),
      h("p", null, "بُنيت كل تفصيلة لتخدم هدفًا واحدًا: أن يخرج الطالب قادرًا على تفسير ظاهرة، لا على استرجاع جملة."),
      h(
        "ul",
        { class: "ticks" },
        tick("تدرّج حقيقي: لا نبدأ بالأمراض قبل فهم الخلية والأنسجة والأجهزة."),
        tick("تصحيح فوري يشرح لماذا الإجابة صحيحة ولماذا الخاطئة خاطئة، ويكشف الفكرة الشائعة وراء الخطأ."),
        tick("إتقان معلن الصيغة: 40% لإكمال الدرس + 60% لأفضل نتيجة اختبار، خطوة بخطوة بدل صندوق أسود."),
        tick("معلّم سقراطي يسأل ويلمّح ويبسّط ثم يشرح عند الحاجة، بدل إلقاء الإجابة الجاهزة."),
        tick("مصطلحات عربية وإنجليزية معًا، ومراجع علمية حقيقية بجانب كل قسم."),
      ),
    ),
    h(
      "article",
      { class: "card about-card" },
      h("h2", null, icon("grid"), "المواد الست… قصة واحدة مترابطة"),
      h("p", null, "كل مادة تفتح الباب لما بعدها. اضغط على أي مادة لتصفح دروسها ومخرجاتها."),
      h(
        "div",
        { class: "about-subjects" },
        subjects.map((subject) =>
          h(
            "a",
            {
              class: "about-subject-row",
              href: `/subjects/${encodeURIComponent(subject.id)}`,
              style: { "--subject": subject.color, "--subject-soft": subject.soft },
            },
            subjectMedallion(subject, "sm"),
            h("span", { class: "grow" }, subject.titleAr),
            h("small", null, `${subject.lessonCount} ${subject.lessonCount === 1 ? "درس" : "دروس"}`),
            icon("chevronLeft", "muted"),
          ),
        ),
      ),
    ),
    h(
      "article",
      { class: "card about-card" },
      h("h2", null, icon("shield"), "الخصوصية والأمان منذ التصميم"),
      h("p", null, "طلاب المدارس لا يحتاجون إلى تقديم بريد إلكتروني أو رقم هاتف ليتعلّموا. لذلك بنينا الحساب على اسم مستخدم وكلمة مرور فقط."),
      h(
        "ul",
        { class: "ticks" },
        tick("كلمة المرور تُخزَّن كبصمة مشتقة بـPBKDF2-SHA256 (210,000 تكرار) ولا تُحفظ نصًا صريحًا أبدًا."),
        tick("الجلسة في كوكي HttpOnly + SameSite=Lax، والرمز يُخزَّن مجزّأً في قاعدة البيانات ويُستبدل عند تغيير كلمة المرور."),
        tick("حماية الطلبات من CSRF عبر ترويسة عميل مخصّصة وفحص المصدر، مع سياسة CSP صارمة تمنع أي سكربت خارجي."),
        tick("تحكّم كامل: تصدير كل بياناتك كملف JSON أو حذف الحساب نهائيًا من صفحة «حسابي وبياناتي»."),
        tick("جلسات الزوار تجريبية وتُحذف تلقائيًا بعد 30 يومًا من الخمول، ويمكن ترقيتها إلى حساب طالب دون فقدان التقدّم."),
      ),
      h("a", { class: "link-arrow", href: "/account", style: { "margin-top": "0.85rem" } }, "إدارة حسابي وبياناتي", icon("arrowLeft")),
    ),
    h(
      "article",
      { class: "card about-card" },
      h("h2", null, icon("flask"), "تقنية بسيطة… بلا تعقيد خفي"),
      h(
        "p",
        null,
        "يعمل المشروع على خادم Deno 2 مع TypeScript وقاعدة بيانات SQLite مدمجة، وواجهة ويب مكتوبة بـJavaScript قياسي دون أطر عمل أو أدوات بناء أو شبكات توصيل محتوى (CDN). الرسوم كلها SVG أصلية، والخطوط مستضافة ذاتيًا.",
      ),
      h(
        "div",
        { class: "tech-pills" },
        ["Deno 2", "TypeScript", "SQLite", "Vanilla JavaScript", "SVG أصلي", "IBM Plex Sans Arabic"].map((t) =>
          h("span", { class: "pill pill-plain" }, t),
        ),
      ),
      h(
        "p",
        { style: { "margin-top": "0.75rem" } },
        "هذا الاختيار مقصود: سطح هجوم أصغر، تشغيل محلي بسيط، وسهولة مراجعة الكود وفهمه. لا توجد أدوات تتبّع أو إعلانات أو خدمات ذكاء اصطناعي خارجية.",
      ),
    ),
    h(
      "article",
      { class: "card about-card" },
      h("h2", null, icon("flag"), "حدود صريحة… ونزاهة أكاديمية"),
      h("p", null, "نفضّل الوضوح على المبالغة. هذه حدود المنصة كما هي الآن:"),
      h(
        "ul",
        { class: "ticks" },
        tick("محتوى تعليمي مبسّط لمنهج الثانوية وما بعده، وليس بديلًا عن استشارة الطبيب أو التشخيص أو وصف الدواء."),
        tick("المعلّم السقراطي محرّك حوار محلي مبني على قاعدة مفاهيم ومنطق قواعد — وليس نموذجًا توليديًا كبيرًا، وقد لا يفهم كل صياغة."),
        tick("رسوم المختبرات توضيحية أصلية وليست صورًا مجهرية أو تشريحية حقيقية."),
        tick("المراجع المصنفة «كتب مطبوعة» دون رابط لا نرفق لها روابط متجر غير مستقرة؛ بياناتها الببليوغرافية كاملة."),
        tick("المحتوى قابل للتحسين والتصحيح، وأي خطأ علمي يُعالج بالرجوع إلى المصدر."),
      ),
    ),
  );

  const cta = h(
    "section",
    { class: "cta-band about-cta" },
    h(
      "div",
      { class: "cta-band-text" },
      h("span", { class: "eyebrow" }, "جاهز تبدأ؟"),
      h("h2", null, "خطوتك الأولى من الخلية…"),
      h(
        "p",
        null,
        "ادخل كزائر بنقرة واحدة لترى الدروس والاختبارات والمختبرات والمعلّم السقراطي ولوحة التقدّم، أو أنشئ حساب طالب باسم مستخدم وكلمة مرور فقط ليُحفظ تقدّمك بشكل دائم.",
      ),
    ),
    h(
      "div",
      { class: "cta-band-actions" },
      store.user
        ? h("a", { class: "btn btn-white btn-lg", href: "/curriculum" }, icon("book"), "تصفّح المنهج")
        : h("button", { class: "btn btn-white btn-lg", type: "button", "data-guest-cta": "" }, icon("sparkles"), "ابدأ كزائر الآن"),
      h("a", { class: "btn btn-outline-light btn-lg", href: "/register" }, icon("user"), "إنشاء حساب طالب"),
    ),
  );

  return h(
    "div",
    { class: "container page" },
    crumbs([
      { label: "الرئيسية", href: "/" },
      { label: "عن ميدليرن مصر" },
    ]),
    hero,
    award,
    grid,
    cta,
  );
}
