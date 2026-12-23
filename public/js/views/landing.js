import { h, icon, subjectMedallion, sectionHead, lessonCountLabel as durationLabel } from "../ui.js";
import { fetchOverview } from "../api.js";
import { labThumb } from "./shared.js";

const STAGE_TONES = [
  { color: "#0c736b", soft: "#dff2ed" },
  { color: "#b25a2c", soft: "#fbeadf" },
  { color: "#2f6ea5", soft: "#e4eef8" },
  { color: "#b04343", soft: "#f8e4e1" },
];

const LAB_PATHS = { cell: "/labs/cell", body: "/labs/body", microscope: "/labs/microscope" };

function heroIllustration() {
  return `<svg viewBox="0 0 480 440" role="img" aria-label="رسم أصلي لخلية حية فوق كتاب مفتوح تحيط بها رموز العلم">
    <defs>
      <linearGradient id="hm-cell" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#e9f8f4"/><stop offset="1" stop-color="#c7e9e1"/>
      </linearGradient>
      <linearGradient id="hm-nuc" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#9fd6cd"/><stop offset="1" stop-color="#5fb4a8"/>
      </linearGradient>
      <linearGradient id="hm-book" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffdf9"/><stop offset="1" stop-color="#f1e6d0"/>
      </linearGradient>
    </defs>
    <g opacity=".7" fill="#0c736b">
      <circle cx="74" cy="84" r="5"/><circle cx="404" cy="62" r="4" fill="#d5643e"/>
      <circle cx="436" cy="158" r="3" fill="#d9992a"/><circle cx="44" cy="248" r="3.5" fill="#d9992a"/>
      <circle cx="398" cy="318" r="5" fill="#0c736b" opacity=".45"/>
    </g>
    <g fill="none" stroke="#d5643e" stroke-width="2.4" stroke-linecap="round" opacity=".55">
      <path d="M58 150c14-10 30-10 44 0s30 10 44 0"/>
      <path d="M352 108c10-8 22-8 32 0s22 8 32 0"/>
    </g>
    <circle cx="240" cy="192" r="146" fill="#fffdf9" stroke="#e6dccb" stroke-width="2.5"/>
    <circle cx="240" cy="192" r="130" fill="url(#hm-cell)" stroke="#0c736b" stroke-width="5"/>
    <circle cx="240" cy="192" r="115" fill="none" stroke="#fffdf9" stroke-width="2.4" opacity=".75" stroke-dasharray="3 9" stroke-linecap="round"/>

    <!-- الشبكة الإندوبلازمية -->
    <g fill="none" stroke="#0c736b" stroke-width="3" stroke-linecap="round" opacity=".48">
      <path d="M174 130c-18 22-25 50-17 77"/>
      <path d="M162 152c-12 18-15 39-9 58"/>
      <path d="M300 118c20 16 31 38 32 62"/>
      <path d="M310 146c12 12 18 28 17 45"/>
    </g>
    <!-- الريبوسومات -->
    <g fill="#0c736b" opacity=".55">
      <circle cx="166" cy="140" r="3.2"/><circle cx="155" cy="168" r="2.8"/><circle cx="160" cy="198" r="3"/>
      <circle cx="303" cy="128" r="3.1"/><circle cx="318" cy="155" r="2.8"/><circle cx="325" cy="184" r="2.9"/>
      <circle cx="208" cy="86" r="2.6"/><circle cx="264" cy="84" r="3"/><circle cx="292" cy="99" r="2.4"/>
      <circle cx="186" cy="108" r="2.5"/><circle cx="136" cy="232" r="2.8"/><circle cx="344" cy="226" r="2.8"/>
    </g>

    <!-- النواة -->
    <circle cx="228" cy="186" r="58" fill="url(#hm-nuc)" stroke="#0c736b" stroke-width="4.5"/>
    <circle cx="228" cy="186" r="48" fill="none" stroke="#fffdf9" stroke-width="2.2" opacity=".55" stroke-dasharray="5 7"/>
    <circle cx="216" cy="170" r="18" fill="#0c665e" opacity=".85"/>
    <circle cx="212" cy="166" r="6" fill="#b7e4dc" opacity=".85"/>
    <g fill="#0c736b" opacity=".45">
      <circle cx="244" cy="158" r="3.4"/><circle cx="256" cy="186" r="2.8"/><circle cx="236" cy="212" r="3.1"/><circle cx="202" cy="202" r="2.6"/>
    </g>

    <!-- الميتوكوندريا -->
    <g stroke="#9c3f20" stroke-width="2.6">
      <g transform="rotate(-26 329 250)">
        <ellipse cx="329" cy="250" rx="30" ry="15" fill="#e78a63"/>
        <path d="M308 244c5 7 10-7 15 0s10-7 15 0 10-7 14 0" fill="none" stroke="#fffdf9" stroke-width="2.3" stroke-linecap="round"/>
      </g>
      <g transform="rotate(28 160 262)">
        <ellipse cx="160" cy="262" rx="26" ry="13.5" fill="#e78a63"/>
        <path d="M141 258c4 6 9-6 13 0s9-6 13 0 8-6 12 0" fill="none" stroke="#fffdf9" stroke-width="2.2" stroke-linecap="round"/>
      </g>
      <g transform="rotate(-68 292 302)">
        <ellipse cx="292" cy="302" rx="22" ry="11.5" fill="#e78a63"/>
        <path d="M276 300c4 5 7-5 11 0s7-5 11 0 6-5 10 0" fill="none" stroke="#fffdf9" stroke-width="2" stroke-linecap="round"/>
      </g>
    </g>

    <!-- جهاز جولجي -->
    <g fill="none" stroke="#c98b1f" stroke-width="6" stroke-linecap="round">
      <path d="M286 196c12-8 24-8 36 0"/>
      <path d="M288 208c11-7 22-7 32 0"/>
      <path d="M291 220c9-6 18-6 27 0"/>
    </g>

    <!-- الليزوسومات والحويصلات -->
    <g>
      <circle cx="308" cy="160" r="13" fill="#f6d9a0" stroke="#c98b1f" stroke-width="2.6"/>
      <circle cx="305" cy="164" r="2.4" fill="#c98b1f"/><circle cx="312" cy="157" r="2" fill="#c98b1f"/>
      <circle cx="142" cy="134" r="10" fill="#f6d9a0" stroke="#c98b1f" stroke-width="2.4"/>
      <circle cx="344" cy="178" r="6.5" fill="#d5643e" opacity=".85"/>
      <circle cx="118" cy="206" r="6" fill="#d5643e" opacity=".8"/>
      <circle cx="322" cy="212" r="4.6" fill="#d5643e" opacity=".82"/>
    </g>

    <!-- كتاب مفتوح -->
    <g>
      <path d="M84 342c50-20 104-20 156 0 52-20 106-20 156 0v34c-50-20-104-20-156 0-52-20-106-20-156 0Z" fill="#0c4f49"/>
      <path d="M94 330c48-19 100-19 146 0 46-19 98-19 146 0v36c-48-19-100-19-146 0-46-19-98-19-146 0Z" fill="url(#hm-book)" stroke="#0c736b" stroke-width="3.2"/>
      <path d="M240 330v36" stroke="#0c736b" stroke-width="3.2" stroke-linecap="round"/>
      <g stroke="#c9b796" stroke-width="2.5" stroke-linecap="round">
        <path d="M126 342c24-7 48-8 72-3M128 354c24-7 48-8 70-3M122 365c24-7 48-8 72-3"/>
        <path d="M282 342c24-7 48-8 72-3M280 354c24-7 48-8 72-3M286 365c24-7 48-8 72-3"/>
      </g>
    </g>
    <!-- الحمض النووي الصغير -->
    <g transform="translate(380 344) rotate(18)" fill="none" stroke="#0c736b" stroke-width="3" stroke-linecap="round" opacity=".8">
      <path d="M0 0c0 12 20 14 20 26S0 38 0 50"/>
      <path d="M20 0c0 12-20 14-20 26s20 12 20 24"/>
      <path d="M4 8h12M3 18h14M3 32h14M4 42h12" stroke="#d5643e" stroke-width="2.2"/>
    </g>
    <g transform="translate(64 332) rotate(-18)" fill="none" stroke="#0c736b" stroke-width="2.8" stroke-linecap="round" opacity=".75">
      <circle cx="14" cy="14" r="6"/><circle cx="14" cy="38" r="6"/><circle cx="32" cy="26" r="6"/>
      <path d="M14 20v12M20 16l6 6M20 36l6-6"/>
    </g>
  </svg>`;
}

function featureCard({ iconName, title, text, href, linkLabel, tone }) {
  return h(
    "article",
    { class: "card feature-card", style: tone ? { "--subject": tone.color, "--subject-soft": tone.soft } : null },
    h("span", { class: "feature-icon" }, icon(iconName)),
    h("h3", null, title),
    h("p", null, text),
    href ? h("a", { class: "link-arrow", href }, linkLabel, icon("arrowLeft")) : null,
  );
}

function subjectCard(subject) {
  return h(
    "a",
    {
      class: "card card-hover subject-card",
      href: `/subjects/${encodeURIComponent(subject.id)}`,
      style: { "--subject": subject.color, "--subject-soft": subject.soft },
    },
    h(
      "div",
      { class: "subject-card-top" },
      subjectMedallion(subject, "md"),
      h("div", null, h("h3", null, subject.titleAr), h("span", { class: "en" }, subject.titleEn)),
    ),
    h("span", { class: "subject-card-tagline" }, subject.tagline),
    h("p", { class: "clamp-3" }, subject.description),
    h(
      "div",
      { class: "subject-card-foot" },
      h("span", null, icon("book"), ` ${durationLabel(subject.lessonCount)}`),
      h("span", { class: "link-arrow" }, "استكشف المادة", icon("arrowLeft")),
    ),
  );
}

export async function landingView() {
  const overview = await fetchOverview();
  const { stats } = overview;

  const hero = h(
    "section",
    { class: "hero" },
    h(
      "div",
      { class: "container hero-grid" },
      h(
        "div",
        { class: "hero-copy" },
        h(
          "span",
          { class: "hero-badge" },
          h("span", { class: "dot", "aria-hidden": "true" }),
          "منصة تعليمية مصرية أصلية",
          h("span", { class: "spark", "aria-hidden": "true" }, icon("sparkles")),
          "للثانوية العامة وما بعدها",
        ),
        h(
          "h1",
          null,
          "من الخلية… ",
          h("span", { class: "hl" }, "إلى فهم"),
          " ",
          h("span", { class: "hl-accent" }, "الحياة"),
        ),
        h(
          "p",
          { class: "hero-lead" },
          "منهج عربي متدرّج في علم الخلية والكيمياء الحيوية والتشريح والفسيولوجيا والأحياء الدقيقة وعلم الأمراض. شرح يُبني خطوة بخطوة، ومختبرات تفاعلية، وأسئلة تصحّح فهمك فورًا، ومعلّم سقراطي يسألك حتى تكتشف الإجابة بنفسك.",
        ),
        h(
          "div",
          { class: "hero-cta" },
          h("button", { class: "btn btn-accent btn-lg", type: "button", "data-guest-cta": "" }, icon("sparkles"), "ابدأ التعلّم كزائر"),
          h("a", { class: "btn btn-ghost btn-lg", href: "/curriculum" }, icon("book"), "استكشف المنهج"),
          h("a", { class: "btn btn-link", href: "/register" }, "إنشاء حساب طالب", icon("arrowLeft")),
        ),
        h(
          "div",
          { class: "hero-pills" },
          h("span", { class: "pill pill-teal" }, icon("check"), "بدون بريد إلكتروني أو رقم هاتف"),
          h("span", { class: "pill pill-gold" }, icon("shield"), "شرح أصلي ومراجع حقيقية"),
          h("span", { class: "pill" }, icon("globe"), "عربي أولًا بمصطلحات إنجليزية"),
        ),
        h(
          "p",
          { class: "hero-trust" },
          icon("info"),
          "جلسة الزائر تعمل دون كلمة مرور وتُحذف تلقائيًا بعد 30 يومًا من الخمول — وأنت تتحكم في بياناتك بالتصدير أو الحذف.",
        ),
      ),
      h(
        "div",
        { class: "hero-visual" },
        h("div", { class: "hero-blob", "aria-hidden": "true" }),
        h("div", { class: "hero-art", html: heroIllustration() }),
        h(
          "div",
          { class: "float-card fc-1" },
          h("span", { class: "fc-icon" }, icon("book")),
          h("span", null, durationLabel(stats.lessons), " في ", String(stats.stages), " مراحل", h("small", null, "مسار متدرّج من الخلية إلى المرض")),
        ),
        h(
          "div",
          { class: "float-card fc-2" },
          h("span", { class: "fc-icon" }, icon("target")),
          h("span", null, `${stats.questions} سؤالًا بتفسير`, h("small", null, "تصحيح فوري على الخادم")),
        ),
        h(
          "div",
          { class: "float-card fc-3" },
          h("span", { class: "fc-icon" }, icon("chat")),
          h("span", null, "معلّم سقراطي محلي", h("small", null, "يسأل ويلمّح ويصحّح المفاهيم")),
        ),
      ),
    ),
  );

  const statsBand = h(
    "div",
    { class: "container" },
    h(
      "div",
      { class: "stats-band", role: "list", "aria-label": `أرقام ميدليرن مصر: ${stats.lessons} درسًا، ${stats.questions} سؤالًا، ${stats.subjects} مواد، ${stats.stages} مراحل، ${stats.references} مراجع` },
      [
        [stats.lessons, "درسًا تفاعليًا"],
        [stats.questions, "سؤالًا مع الشرح"],
        [stats.stages, "مراحل متدرّجة"],
        [stats.subjects, "مواد مترابطة"],
        [stats.references, "مراجع علمية حقيقية"],
      ].map(([num, label]) =>
        h("div", { class: "stat-band-item", role: "listitem" }, h("strong", { class: "stat-band-num" }, String(num)), h("span", { class: "stat-band-label" }, label)),
      ),
    ),
  );

  const subjectsSection = h(
    "section",
    { class: "section", id: "subjects" },
    h(
      "div",
      { class: "container" },
      sectionHead({
        eyebrow: "خريطة المنهج",
        title: "ست مواد مترابطة… من الجزيء إلى الجهاز وإلى فهم المرض",
        text: "كل مادة تبني على التي قبلها. تبدأ بالخلية وجزيئاتها، ثم تتخصص الأنسجة وتتنوع الميكروبات، حتى تصل إلى تفسير ما يحدث عندما يختل النظام.",
        action: h("a", { class: "btn btn-ghost", href: "/curriculum" }, "المنهج كاملًا", icon("arrowLeft")),
      }),
      h("div", { class: "subject-cards" }, overview.subjects.map(subjectCard)),
    ),
  );

  const stagesSection = h(
    "section",
    { class: "section section-alt", id: "stages" },
    h(
      "div",
      { class: "container" },
      sectionHead({
        eyebrow: "المسار التدريجي",
        title: "أربع مراحل تبني الفهم خطوة بخطوة",
        text: "لا نبدأ بالأمراض قبل أن نفهم الخلية. كل مرحلة تجيب عن سؤال كبير، ثم تفتح الباب للسؤال التالي.",
        center: true,
      }),
      h(
        "div",
        { class: "stage-strip" },
        overview.stages.map((stage, index) => {
          const tone = STAGE_TONES[index % STAGE_TONES.length];
          return h(
            "a",
            {
              class: "card card-hover stage-mini",
              href: `/curriculum#stage-${stage.id}`,
              style: { "--subject": tone.color, "--subject-soft": tone.soft },
            },
            h("span", { class: "stage-mini-num" }, String(stage.id)),
            h("span", { class: "eyebrow", style: { color: tone.color, "margin-bottom": "0" } }, stage.titleEn),
            h("h3", null, stage.titleAr),
            h("p", null, stage.description),
            h("small", null, `${durationLabel(stage.lessonCount)} • المرحلة ${stage.id}`),
          );
        }),
      ),
    ),
  );

  const featuresSection = h(
    "section",
    { class: "section" },
    h(
      "div",
      { class: "container" },
      sectionHead({
        eyebrow: "لماذا ميدليرن مصر؟",
        title: "تعلّم تفهمه… لا تحفظه فقط",
        text: "كل ميزة هنا صُمّمت لخدمة الفهم: محتوى مترابط، تدريب يشرح الخطأ، وسائل بصرية أصلية، وبيانات تقدّم واضحة.",
      }),
      h(
        "div",
        { class: "feature-grid" },
        featureCard({
          iconName: "book",
          title: "منهج متدرّج بإحكام",
          text: "19 درسًا في 4 مراحل، كل درس يبني على سابقه ويشير إلى ما بعده. تبدأ من أصغر وحدة حياة وتنتهي بربط الخلية والجهاز والمرض في حالات متكاملة.",
          href: "/curriculum",
          linkLabel: "تصفّح المنهج",
        }),
        featureCard({
          iconName: "target",
          title: "تصحيح فوري يشرح الخطأ",
          text: "65 سؤالًا تشمل اختيارًا من متعدد وإجابات متعددة وحالات تكاملية. تعرف فورًا لماذا إجابتك صحيحة أو خاطئة، وأي فكرة شائعة تقف خلف الخطأ.",
          href: "/quizzes",
          linkLabel: "بنك الاختبارات",
          tone: { color: "#b25a2c", soft: "#fbeadf" },
        }),
        featureCard({
          iconName: "flask",
          title: "مختبرات تفاعلية أصلية",
          text: "خلية حيوانية ونباتية يمكن الضغط على عضياتها، ومستكشف لخمسة أجهزة جسم، ومجهر افتراضي تقارن فيه بشرة البصل وخلايا باطن الخد وخميرة الخبز. كل الرسوم مرسومة خصيصًا للمشروع.",
          href: "/labs",
          linkLabel: "ادخل المختبرات",
          tone: { color: "#67752d", soft: "#eef1dc" },
        }),
        featureCard({
          iconName: "chat",
          title: "معلّم سقراطي محلي",
          text: "محرّك حوار تربوي يسأل أسئلة متدرجة، يمنح تلميحًا ثم تبسيطًا ثم شرحًا كاملًا عند الحاجة، ويصحّح المفاهيم الشائعة. يعمل محليًا وبدون خدمات خارجية.",
          href: "/tutor",
          linkLabel: "تعرّف على المعلّم",
          tone: { color: "#7c4d8a", soft: "#f1e7f5" },
        }),
        featureCard({
          iconName: "chart",
          title: "تحليلات إتقان شفافة",
          text: "لوحة تقدّم تُظهر إتقانك لكل درس ومادة، ومنحنى تطورك، والمفاهيم التي تعثرت فيها، ودفتر أخطائك. صيغة الإتقان معلنة ومفهومة وليست صندوقًا أسود.",
          href: "/progress",
          linkLabel: "شاهد لوحة التقدّم",
          tone: { color: "#2f6ea5", soft: "#e4eef8" },
        }),
        featureCard({
          iconName: "shield",
          title: "خصوصية تناسب طلاب المدارس",
          text: "لا نطلب بريدًا إلكترونيًا ولا رقم هاتف. كلمة المرور تُخزَّن كبصمة مشتقة، والجلسة في كوكي محمي، ويمكنك تصدير بياناتك أو حذف حسابك نهائيًا في أي وقت.",
          href: "/about",
          linkLabel: "اقرأ عن الخصوصية",
          tone: { color: "#0c736b", soft: "#dff2ed" },
        }),
      ),
    ),
  );

  const tutorSection = h(
    "section",
    { class: "section section-alt" },
    h(
      "div",
      { class: "container split-section" },
      h(
        "div",
        { class: "split-copy" },
        h("span", { class: "eyebrow" }, "المعلّم السقراطي"),
        h("h2", { class: "h2" }, "لن يعطيك الإجابة جاهزة… سيقودك إليها بالسؤال"),
        h(
          "p",
          { class: "section-sub" },
          "في المعلّم السقراطي تبدأ من سؤال قصير. إذا تعثرت يمنحك تلميحًا، ثم يبسّط السؤال، ثم يعرض عليك شرحًا كاملًا — المهم أن تفهم لماذا الإجابة صحيحة، لا أن تحفظها.",
        ),
        h(
          "ul",
          { class: "check-list" },
          h("li", null, icon("check"), "16 مفهومًا أساسيًا تغطي المسار من الخلية إلى الأورام."),
          h("li", null, icon("check"), "يكشف المفاهيم الشائعة الخاطئة ويعيد بناء الفكرة الصحيحة."),
          h("li", null, icon("check"), "يرفض طلبات التشخيص والجرعات الدوائية ويوجّهك للرقم 123 عند الأعراض الطارئة."),
          h("li", null, icon("check"), "محلي بالكامل: قاعدة مفاهيم ومنطق حوار، وليس نموذجًا توليديًا يخترع إجابات."),
        ),
        h(
          "a",
          { class: "btn btn-primary", href: "/tutor" },
          icon("chat"),
          "جرّب المعلّم السقراطي",
        ),
      ),
      h(
        "div",
        { class: "card card-pad preview-chat", "aria-label": "مثال توضيحي لحوار مع المعلّم السقراطي" },
        h(
          "div",
          { class: "preview-chat-head" },
          h("span", { class: "tutor-avatar" }, icon("chat")),
          h("span", null, "المعلّم السقراطي", h("small", null, "مثال توضيحي من المحرّك المحلي")),
        ),
        h(
          "div",
          { class: "chat-bubble chat-bubble-ai" },
          "قبل أن نبدأ: ما الفرق الأساسي بين الخلية البكتيرية وخلية الإنسان من حيث المادة الوراثية؟",
        ),
        h("div", { class: "chat-bubble chat-bubble-user" }, "أظن أن البكتيريا ليس لديها DNA!"),
        h(
          "div",
          { class: "chat-bubble chat-bubble-ai" },
          "تصحيح مهم: البكتيريا تمتلك DNA بالفعل! لكنه موجود في منطقة تُسمى النيوكليويد دون غشاء نووي يحيط به. أين يوجد DNA في خلية الإنسان؟",
        ),
        h(
          "p",
          { class: "preview-note" },
          icon("info"),
          "حوار توضيحي من محرّك محلي، وليس ذكاءً اصطناعيًا توليديًا.",
        ),
      ),
    ),
  );

  const labsSection = h(
    "section",
    { class: "section" },
    h(
      "div",
      { class: "container" },
      sectionHead({
        eyebrow: "المختبرات التفاعلية",
        title: "شاهد… اضغط… وجرّب بنفسك",
        text: "ثلاثة مختبرات بلا إضافات خارجية: رسوم SVG أصلية مصنوعة خصيصًا لميدليرن مصر، تعمل على الحاسوب والهاتف.",
        action: h("a", { class: "btn btn-ghost", href: "/labs" }, "كل المختبرات", icon("arrowLeft")),
      }),
      h(
        "div",
        { class: "lab-grid" },
        overview.labs.map((lab, index) => {
          const tone = STAGE_TONES[index % STAGE_TONES.length];
          return h(
            "a",
            {
              class: "card card-hover lab-card",
              href: LAB_PATHS[lab.id] ?? "/labs",
              style: { "--subject": tone.color, "--subject-soft": tone.soft },
            },
            h("div", { class: "lab-preview", html: labThumb(lab.id) }),
            h(
              "div",
              { class: "lab-card-body" },
              h("span", { class: "subject-badge", style: { "--subject": tone.color, "--subject-soft": tone.soft } }, "مختبر تفاعلي"),
              h("h3", null, lab.titleAr),
              h("p", { class: "clamp-3" }, lab.description),
              h("span", { class: "link-arrow" }, "ادخل المختبر", icon("arrowLeft")),
            ),
          );
        }),
      ),
    ),
  );

  const ctaBand = h(
    "section",
    { class: "container", style: { "margin-top": "1rem" } },
    h(
      "div",
      { class: "cta-band" },
      h(
        "div",
        { class: "cta-band-text" },
        h("span", { class: "eyebrow" }, "خطوتك الأولى"),
        h("h2", null, "جاهز تبدأ من الخلية؟"),
        h(
          "p",
          null,
          "ابدأ كزائر بنقرة واحدة دون أي بيانات، أو أنشئ حساب طالب ليُحفظ تقدّمك بشكل دائم. جلسة الزائر صالحة 30 يومًا وتُحذف تلقائيًا عند الخمول، ويمكنك ترقيتها إلى حساب طالب في أي لحظة دون فقدان ما أنجزته.",
        ),
      ),
      h(
        "div",
        { class: "cta-band-actions" },
        h("button", { class: "btn btn-white btn-lg", type: "button", "data-guest-cta": "" }, icon("sparkles"), "ابدأ كزائر الآن"),
        h("a", { class: "btn btn-outline-light btn-lg", href: "/register" }, icon("user"), "إنشاء حساب طالب"),
      ),
    ),
  );

  return h(
    "div",
    { class: "landing" },
    hero,
    statsBand,
    subjectsSection,
    stagesSection,
    featuresSection,
    tutorSection,
    labsSection,
    ctaBand,
  );
}
