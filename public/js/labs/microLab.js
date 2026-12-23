import { h, icon, pageHead } from "../ui.js";
import { crumbs } from "../views/shared.js";

/* ------------------------------------------------------------------ */
/* Deterministic helpers for original SVG specimen drawings            */
/* ------------------------------------------------------------------ */

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function blobPath(cx, cy, rx, ry, rnd, points = 11, spread = 0.14) {
  const pts = [];
  for (let i = 0; i < points; i += 1) {
    const a = (Math.PI * 2 * i) / points;
    const k = 1 - spread + rnd() * spread * 2;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const first = mid(pts[0], pts[1]);
  let d = `M${first[0].toFixed(1)} ${first[1].toFixed(1)}`;
  for (let i = 1; i <= points; i += 1) {
    const p = pts[i % points];
    const m = mid(p, pts[(i + 1) % points]);
    d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

/* -------------------------- Onion epidermis ------------------------- */

function onionSvg() {
  const rnd = seeded(1207);
  const tints = ["#f6edc6", "#f3e8bb", "#f8f0cf", "#f1e4b3", "#f5ecc4"];
  let cells = "";
  for (let r = 0; r < 6; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      const x = c * 124 - 34 + (r % 2 ? 34 : 0);
      const y = r * 104 - 26;
      const w = 108 + Math.round(rnd() * 5);
      const h = 88 + Math.round(rnd() * 5);
      const tilt = (rnd() * 2.6 - 1.3).toFixed(1);
      const mx = x + w / 2;
      const my = y + h / 2;
      const rightSide = rnd() > 0.5;
      const nucX = x + w * (rightSide ? 0.76 + rnd() * 0.06 : 0.18 + rnd() * 0.06);
      const nucY = y + h * (0.28 + rnd() * 0.42);
      const fill = tints[Math.floor(rnd() * tints.length)];
      const gran = [0, 1, 2]
        .map(() => {
          const gx = x + 18 + rnd() * (w - 36);
          const gy = y + 16 + rnd() * (h - 32);
          return `<circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="${(1.6 + rnd() * 1.4).toFixed(1)}" fill="#d5c682"/>`;
        })
        .join("");
      cells += `<g transform="rotate(${tilt} ${mx} ${my})">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="17" fill="${fill}" stroke="#998a3e" stroke-width="5"/>
        <rect x="${x + 9}" y="${y + 9}" width="${w - 18}" height="${h - 18}" rx="11" fill="#fbf5da" stroke="#cdc188" stroke-width="2"/>
        <ellipse cx="${nucX.toFixed(1)}" cy="${nucY.toFixed(1)}" rx="13" ry="10" fill="#6f4f93" stroke="#4c326b" stroke-width="2"/>
        <circle cx="${(nucX + (rnd() * 4 - 2)).toFixed(1)}" cy="${(nucY - 1).toFixed(1)}" r="4" fill="#4a3169"/>
        ${gran}
      </g>`;
    }
  }
  return `<svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="رسم مبسّط لخلايا بشرة البصل تحت المجهر">
    <rect width="600" height="600" fill="#ece1b7"/>
    <rect width="600" height="600" fill="#f8f1d8" opacity=".25"/>
    ${cells}
  </svg>`;
}

/* ---------------------------- Cheek cells --------------------------- */

function cheekSvg() {
  const rnd = seeded(4411);
  const defs = [
    [150, 168, 74, 58],
    [455, 162, 78, 56],
    [132, 446, 82, 62],
    [468, 448, 76, 64],
    [304, 96, 64, 46],
    [296, 512, 78, 52],
    [84, 302, 48, 62],
    [520, 302, 52, 60],
    [214, 214, 46, 36],
    [398, 392, 46, 36],
    [300, 300, 96, 74],
  ];
  const cyto = ["#ece6f8", "#e4edf9", "#f1ebf9", "#e7e2f6", "#e9eef9"];
  let cells = "";
  defs.forEach(([cx, cy, rx, ry], idx) => {
    const main = idx === defs.length - 1;
    const fill = cyto[Math.floor(rnd() * cyto.length)];
    const d = blobPath(cx, cy, rx, ry, rnd, 12, 0.13);
    const nx = cx + (rnd() * 12 - 6);
    const ny = cy + (rnd() * 10 - 5);
    const nd = blobPath(nx, ny, rx * 0.3, ry * 0.3, rnd, 9, 0.09);
    let granules = "";
    for (let g = 0; g < 5; g += 1) {
      const a = rnd() * Math.PI * 2;
      const rad = 0.45 + rnd() * 0.35;
      const gx = cx + Math.cos(a) * rx * rad;
      const gy = cy + Math.sin(a) * ry * rad;
      granules += `<circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="${(1.4 + rnd() * 1.3).toFixed(1)}" fill="#a999cf" opacity=".65"/>`;
    }
    cells += `<g>
      <path d="${d}" fill="${fill}" fill-opacity=".95" stroke="#8b7ab8" stroke-width="${main ? 3.8 : 3.2}"/>
      <path d="${nd}" fill="#5f4b9b" stroke="#44337c" stroke-width="1.8"/>
      <ellipse cx="${(nx - rx * 0.05).toFixed(1)}" cy="${(ny - ry * 0.05).toFixed(1)}" rx="${(rx * 0.09).toFixed(1)}" ry="${(ry * 0.08).toFixed(1)}" fill="#7f6bb7" opacity=".8"/>
      ${granules}
    </g>`;
  });
  return `<svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="رسم مبسّط لخلايا طلائية مفلطحة من باطن الخد">
    <rect width="600" height="600" fill="#f7eef3" opacity=".5"/>
    ${cells}
  </svg>`;
}

/* ------------------------------- Yeast ------------------------------ */

function yeastSvg() {
  const rnd = seeded(9021);
  const defs = [
    [146, 148, 48, 35, -22, 0],
    [462, 142, 46, 34, 24, 1],
    [108, 330, 47, 34, 14, 0],
    [502, 320, 51, 36, -17, 1],
    [188, 468, 46, 32, 9, 0],
    [424, 478, 49, 35, -12, 1],
    [300, 108, 44, 32, 5, 0],
    [300, 506, 47, 34, -8, 0],
    [86, 224, 37, 27, -30, 0],
    [532, 214, 38, 28, 29, 0],
    [226, 232, 40, 30, 18, 0],
    [374, 378, 41, 30, -20, 1],
    [204, 348, 36, 26, 38, 0],
    [402, 228, 37, 27, -34, 0],
    [300, 396, 40, 29, 8, 0],
    [300, 300, 62, 44, -4, 1],
  ];
  let cells = "";
  defs.forEach(([x, y, rx, ry, rot, hasBud], idx) => {
    const main = idx === defs.length - 1;
    const nucR = Math.max(4.6, rx * 0.13);
    const bud = hasBud
      ? (() => {
          const brx = rx * 0.44;
          const bry = ry * 0.42;
          const bx = rx * 0.95;
          const by = -ry * 0.08;
          return `<g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(rnd() * 16 - 8).toFixed(1)})">
            <ellipse rx="${brx.toFixed(1)}" ry="${bry.toFixed(1)}" fill="#ead9a4" stroke="#a9863d" stroke-width="6"/>
            <ellipse rx="${(brx - 4).toFixed(1)}" ry="${(bry - 4).toFixed(1)}" fill="#fbf4dd" stroke="#c9b064" stroke-width="1.8"/>
            <ellipse cx="${(-brx * 0.16).toFixed(1)}" cy="${(bry * 0.1).toFixed(1)}" rx="${(brx * 0.4).toFixed(1)}" ry="${(bry * 0.42).toFixed(1)}" fill="#d9ebef" opacity=".85" stroke="#a9c8cf" stroke-width="1.4"/>
            <circle cx="${(brx * 0.3).toFixed(1)}" cy="${(-bry * 0.16).toFixed(1)}" r="${(nucR * 0.7).toFixed(1)}" fill="#6f4f93"/>
          </g>`;
        })()
      : "";
    const granules = [0, 1, 2, 3]
      .map(() => {
        const gx = (rnd() * rx * 1.1 - rx * 0.15).toFixed(1);
        const gy = (rnd() * ry * 0.9 - ry * 0.15).toFixed(1);
        return `<circle cx="${gx}" cy="${gy}" r="${(1.3 + rnd() * 1.4).toFixed(1)}" fill="#d6bd75" opacity=".85"/>`;
      })
      .join("");
    cells += `<g transform="translate(${x} ${y}) rotate(${rot})">
      ${bud}
      <ellipse rx="${rx}" ry="${ry}" fill="#ead9a4" stroke="#a9863d" stroke-width="${main ? 7.5 : 6.5}"/>
      <ellipse rx="${(rx - 5).toFixed(1)}" ry="${(ry - 5).toFixed(1)}" fill="#fbf4dd" stroke="#c9b064" stroke-width="2"/>
      <ellipse cx="${(-rx * 0.22).toFixed(1)}" cy="${(ry * 0.07).toFixed(1)}" rx="${(rx * 0.4).toFixed(1)}" ry="${(ry * 0.46).toFixed(1)}" fill="#d9ebef" opacity=".88" stroke="#a9c8cf" stroke-width="1.6"/>
      ${granules}
      <circle cx="${(rx * 0.32).toFixed(1)}" cy="${(-ry * 0.22).toFixed(1)}" r="${nucR.toFixed(1)}" fill="#6f4f93" stroke="#4c326b" stroke-width="1.4"/>
      <circle cx="${(rx * 0.32 + 1.5).toFixed(1)}" cy="${(-ry * 0.22 - 1).toFixed(1)}" r="${(nucR * 0.36).toFixed(1)}" fill="#4a3169"/>
    </g>`;
  });
  return `<svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="رسم مبسّط لخلايا خميرة بعضها يتبرعم">
    <rect width="600" height="600" fill="#f4ebd0" opacity=".45"/>
    ${cells}
  </svg>`;
}

/* ------------------------------------------------------------------ */
/* Objective lenses                                                    */
/* ------------------------------------------------------------------ */

const EYEPIECE = 10;
const SHARP_FOCUS = 72;
const DEFAULT_LIGHT = 78;

const OBJECTIVES = [
  { value: 4, label: "4×", total: EYEPIECE * 4, zoom: 0.9 },
  { value: 10, label: "10×", total: EYEPIECE * 10, zoom: 1.28 },
  { value: 40, label: "40×", total: EYEPIECE * 40, zoom: 1.95 },
];

/* ------------------------------------------------------------------ */
/* Specimen catalogue                                                  */
/* ------------------------------------------------------------------ */

const SAMPLES = [
  {
    id: "onion",
    titleAr: "بشرة البصل",
    shortTitle: "بشرة البصل",
    titleEn: "Onion Epidermis",
    dot: "#b08b2e",
    orchid: false,
    svg: onionSvg(),
    kind: "خلية نباتية حقيقية النواة",
    stain: "محلول اليود (Iodine): يلوّن السيتوبلازم بلون أصفر فاتح ويجعل النواة أوضح",
    features: "جدار خلوي سميك • نواة مندفعة إلى الطرف • فجوة عصارية كبيرة • سيتوبلازم رقيق",
    note: "بشرة البصل المخزّن لا تحتوي بلاستيدات خضراء لأنها لا تقوم بالبناء الضوئي.",
    observations: {
      4: "في مجال الرؤية الواسع تصطف خلايا بشرة البصل المستطيلة كطوب متراص، وتظهر حدودها متماسكة لأن الجدر الخلوية سميكة وواضحة.",
      10: "تظهر الخلايا أطول مما هي عريضة؛ لكل خلية جدار خلوي واضح ونواة داكنة مندفعة إلى الطرف بسبب الفجوة العصارية الكبيرة التي تشغل معظم الحجم.",
      40: "عند هذا التكبير تتضح النواة وما بداخلها، والطبقة الرقيقة من السيتوبلازم المحيط بالفجوة. لا تظهر بلاستيدات خضراء لأن هذا النسيج المخزّن غير خضر.",
    },
    quiz: {
      prompt: "أي تركيب يفسّر اصطفاف خلايا بشرة البصل في شكل يشبه الطوب؟",
      options: ["الجدار الخلوي السميك", "الأهداب", "البلاستيدات الخضراء", "الجسم المركزي"],
      correct: 0,
      explain: "الجدر الخلوية السليلوزية الصلبة المتلاصقة تمنح النسيج شكله المنتظم وتحدد حدود كل خلية؛ لذلك لا تتغير شكل الخلية بتغير ضغط الماء.",
    },
    links: [
      { href: "/lessons/cell-unit-of-life", label: "الخلية وحدة الحياة", iconName: "book" },
      { href: "/labs/cell", label: "مختبر الخلية", iconName: "cell" },
    ],
  },
  {
    id: "cheek",
    titleAr: "خلايا من باطن الخد",
    shortTitle: "خلايا الخد",
    titleEn: "Human Cheek Cells",
    dot: "#7b62a8",
    orchid: true,
    svg: cheekSvg(),
    kind: "خلية حيوانية حقيقية النواة (طلائية حرشفية مفلطحة)",
    stain: "أزرق الميثيلين (Methylene Blue): يبرز النواة بلون أزرق داكن والسيتوبلازم بلون أزرق فاتح",
    features: "غشاء بلازمي مرن • شكل غير منتظم • نواة مركزية تقريبًا • لا جدار خلوي ولا بلاستيدات",
    note: "خلايا الخد تتساقط باستمرار وتُستبدل بخلايا جديدة تنشأ من الطبقة القاعدية للنسيج الطلائي.",
    observations: {
      4: "خلايا مفلطحة غير منتظمة الحدود، منفردة أو في مجموعات صغيرة؛ لا توجد جدر صلبة ولا اصطفاف منتظم كما في خلايا النبات.",
      10: "تبدو الخلية كصفائح رقيقة شفافة ذات غشاء بلازمي محدد ونواة داكنة قريبة من المركز، والسيتوبلازم فاتح اللون.",
      40: "تتضح حدود النواة والغشاء البلازمي وتظهر حبيبات صغيرة في السيتوبلازم؛ لا توجد فجوة مركزية كبيرة ولا بلاستيدات، وهذا يتفق مع كونها خلية حيوانية.",
    },
    quiz: {
      prompt: "لماذا لا تظهر في خلايا الخد فجوة عصارية كبيرة كما في خلية بشرة البصل؟",
      options: [
        "لأنها خلايا حيوانية بلا جدار خلوي ولا فجوة مركزية كبيرة",
        "لأنها ماتت قبل الفحص",
        "لأن الصبغة أخفت الفجوة",
        "لأنها خلايا بكتيرية",
      ],
      correct: 0,
      explain: "الخلية الحيوانية لا تملك جدارًا خلويًا ولا فجوة عصارية مركزية كبيرة؛ لذلك يتوازن حجمها مع الوسط المحيط ولا تتحمل فرق ضغط كبير.",
    },
    links: [
      { href: "/lessons/anatomy-tissues", label: "الأنسجة الأربعة", iconName: "book" },
      { href: "/lessons/cell-unit-of-life", label: "الخلية وحدة الحياة", iconName: "cell" },
    ],
  },
  {
    id: "yeast",
    titleAr: "خميرة الخبز",
    shortTitle: "الخميرة",
    titleEn: "Baker's Yeast",
    dot: "#3f7f6a",
    orchid: false,
    svg: yeastSvg(),
    kind: "كائن وحيد الخلية حقيقي النواة (فطر خميرة)",
    stain: "أزرق الميثيلين (Methylene Blue) بتركيز منخفض",
    features: "جدار خلوي سميك • فجوة عصارية • نواة صغيرة • براعم تتكون بالتبرعم",
    note: "خميرة الخبز (Saccharomyces cerevisiae) تتكاثر بالتبرعم وتخمّر السكريات منتجةً ثاني أكسيد الكربون والإيثانول.",
    observations: {
      4: "أعداد كثيرة من خلايا بيضاوية صغيرة؛ بعضها مفرد وبعضها متجاور في مجموعات، وبعض الخلايا يحمل برعمًا صغيرًا ملتصقًا به.",
      10: "جدار خلوي سميك واضح، وسيتوبلازم فاتح، وفجوة عصارية ظاهرة. الخميرة كائن وحيد الخلية من الفطريات، أي أنها حقيقية النواة.",
      40: "يمكنك تمييز البرعم (Bud) الملتصق بالخلية الأم في أثناء التبرعم اللاجنسي، والنواة الصغيرة داخل الخلية. الخلايا الأصغر حجمًا عادةً براعم حديثة.",
    },
    quiz: {
      prompt: "ما الدليل الظاهر في الصورة على أن الخميرة تتكاثر بالتبرعم؟",
      options: ["خلايا صغيرة ملتصقة بخلية أكبر", "بلاستيدات خضراء داخل الخلية", "أهداب تسبح بها", "جدار من السليلوز فقط"],
      correct: 0,
      explain: "البرعم خلية صغيرة تنشأ من الخلية الأم ثم تنفصل عنها لاحقًا؛ وهو تكاثر لاجنسي شائع في الخميرة.",
    },
    links: [
      { href: "/lessons/microbiology-microbes", label: "عالم الميكروبات", iconName: "microbe" },
      { href: "/lessons/biochem-metabolism", label: "الأيض وإنتاج ATP", iconName: "flask" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* View                                                                */
/* ------------------------------------------------------------------ */

export async function microLabView(ctx) {
  ctx.setTitle("المجهر الافتراضي");

  let sample = SAMPLES[0];
  let objective = 10;
  let focus = SHARP_FOCUS;
  let light = DEFAULT_LIGHT;
  let quizState = { solved: false, wrong: new Set() };

  const slideEl = h("div", { class: "micro-slide" });
  const hudEl = h("div", { class: "micro-hud" });
  const fieldEl = h(
    "div",
    { class: "micro-field", role: "img" },
    slideEl,
    h("div", { class: "micro-vignette", "aria-hidden": "true" }),
    h("div", { class: "micro-cross", "aria-hidden": "true" }),
    hudEl,
  );
  const readoutEl = h("span", { class: "micro-readout" });
  const instrumentSampleEl = h("span", null);
  const focusStatusEl = h("span", null);
  const lightValueEl = h("span", null);
  const obsTextEl = h("p");
  const detailHost = h("dl", { class: "sample-detail" });
  const quizHost = h("div");
  const linksHost = h("div", { class: "row", style: { "margin-top": "0.8rem" } });

  const sampleButtons = {};
  const sampleGrid = h(
    "div",
    { class: "legend-grid", role: "group", "aria-label": "اختر شريحة المجهر" },
    SAMPLES.map((s) => {
      const btn = h(
        "button",
        {
          class: "legend-btn",
          type: "button",
          "aria-pressed": "false",
          style: { "--dot": s.dot },
          onClick: () => switchSample(s.id),
        },
        h("span", { class: "legend-dot", "aria-hidden": "true" }),
        h("span", null, s.titleAr),
      );
      sampleButtons[s.id] = btn;
      return btn;
    }),
  );

  const objectiveButtons = {};
  const seg = h(
    "div",
    { class: "seg seg-sm", role: "group", "aria-label": "قوة العدسة الشيئية" },
    OBJECTIVES.map((o) => {
      const btn = h(
        "button",
        {
          class: "seg-btn",
          type: "button",
          "aria-pressed": o.value === objective ? "true" : "false",
          onClick: () => setObjective(o.value),
        },
        o.label,
      );
      objectiveButtons[o.value] = btn;
      return btn;
    }),
  );

  const focusInput = h("input", {
    class: "range",
    type: "range",
    min: "0",
    max: "100",
    step: "1",
    value: String(focus),
    "aria-label": "ضبط بؤرة المجهر",
    onInput: (event) => {
      focus = Number(event.target.value);
      applyOptics();
      renderObservation();
    },
  });
  const lightInput = h("input", {
    class: "range",
    type: "range",
    min: "0",
    max: "100",
    step: "1",
    value: String(light),
    "aria-label": "شدة ضوء المجهر",
    onInput: (event) => {
      light = Number(event.target.value);
      applyOptics();
      renderObservation();
    },
  });

  /* ----------------------------- Optics ------------------------------ */

  function currentObjective() {
    return OBJECTIVES.find((o) => o.value === objective) ?? OBJECTIVES[1];
  }

  function blurPx() {
    return (Math.abs(focus - SHARP_FOCUS) / 72) * 5.5;
  }

  function focusStatusText() {
    const b = blurPx();
    if (b < 0.5) return "صورة حادة";
    if (b < 1.8) return "تحتاج ضبطًا بسيطًا";
    return "غير واضحة — أدر المقبض";
  }

  function vignetteOpacity() {
    return 0.87 - (light / 100) * 0.66;
  }

  function applyOptics() {
    const obj = currentObjective();
    slideEl.style.setProperty("--zoom", String(obj.zoom));
    slideEl.style.setProperty("--blur", `${(Math.round(blurPx() * 100) / 100).toFixed(2)}px`);
    fieldEl.style.setProperty("--vignette", vignetteOpacity().toFixed(3));
    readoutEl.replaceChildren(icon("eye"), document.createTextNode(`${obj.total}×`));
    hudEl.textContent = `${sample.shortTitle} • ${obj.total}×`;
    focusStatusEl.textContent = focusStatusText();
    lightValueEl.textContent = `${light}%`;
  }

  /* --------------------------- Observations -------------------------- */

  function observationText() {
    if (blurPx() >= 2.2) {
      return "الصورة غير واضحة حاليًا. حرّك مقبض البؤرة (Focus) حتى تتضح حدود الخلايا والنوى، ثم أعد الملاحظة.";
    }
    if (light < 18) {
      return "الإضاءة خافتة جدًا؛ زد شدة الضوء (Light) لتمييز حدود الخلايا وتفاصيلها الداخلية.";
    }
    if (light > 98) {
      return `${sample.observations[objective]} (الإضاءة مرتفعة جدًا؛ أنقصها قليلًا لتقليل الوهج.)`;
    }
    return sample.observations[objective];
  }

  function renderObservation() {
    const obj = currentObjective();
    obsTextEl.textContent = observationText();
    obsMetaEl.textContent = `${sample.titleAr} — ${obj.total}× (${EYEPIECE}× عينية × ${obj.value}× شيئية)`;
  }

  const obsMetaEl = h("div", { class: "tiny muted", style: { "margin-bottom": "0.25rem" } });

  /* ------------------------------ Details ---------------------------- */

  function renderDetails() {
    const obj = currentObjective();
    detailHost.replaceChildren(
      h("dt", null, "العينة"),
      h("dd", null, sample.titleAr, " ", h("span", { class: "en muted", dir: "ltr" }, `(${sample.titleEn})`)),
      h("dt", null, "نوع الخلية"),
      h("dd", null, sample.kind),
      h("dt", null, "الصبغة"),
      h("dd", null, sample.stain),
      h("dt", null, "التكبير الكلي"),
      h("dd", null, `${obj.total}× (${EYEPIECE}× عينية × ${obj.value}× شيئية)`),
      h("dt", null, "التركيب الظاهر"),
      h("dd", null, sample.features),
      h("dt", null, "ملاحظة"),
      h("dd", null, sample.note),
    );
  }

  /* ----------------------------- Mini quiz --------------------------- */

  function answerQuick(index, quiz) {
    if (quizState.solved || quizState.wrong.has(index)) return;
    if (index === quiz.correct) {
      quizState.solved = true;
    } else {
      quizState.wrong.add(index);
    }
    renderQuiz();
  }

  function renderQuiz() {
    const quiz = sample.quiz;
    const buttons = quiz.options.map((opt, index) => {
      const solvedChoice = quizState.solved && index === quiz.correct;
      const missed = quizState.wrong.has(index);
      return h(
        "button",
        {
          class: `chip ${solvedChoice ? "is-active" : ""}`.trim(),
          type: "button",
          disabled: quizState.solved || missed,
          style: missed ? { opacity: "0.5", "text-decoration": "line-through" } : null,
          onClick: () => answerQuick(index, quiz),
        },
        missed ? icon("x") : null,
        opt,
      );
    });
    let feedback = null;
    if (quizState.solved) {
      feedback = h("div", { class: "lab-info-tip", style: { "margin-top": "0.65rem" } }, icon("lightbulb"), h("span", null, quiz.explain));
    } else if (quizState.wrong.size) {
      feedback = h(
        "p",
        { class: "hint", role: "status", style: { "margin-top": "0.45rem" } },
        "إجابة غير صحيحة. أعد النظر في العينة ثم جرّب مرة أخرى.",
      );
    }
    quizHost.replaceChildren(
      ...[
        h("h3", { style: { display: "flex", "align-items": "center", gap: "0.4rem", "font-size": "0.92rem", "margin-bottom": "0.4rem" } }, icon("target"), "سؤال المجهر"),
        h("p", { class: "small", style: { "margin-bottom": "0.55rem", "line-height": "1.8" } }, quiz.prompt),
        h("div", { class: "chips-row" }, buttons),
        feedback,
      ].filter(Boolean),
    );
  }

  /* ------------------------------ Switching -------------------------- */

  function switchSample(id) {
    const next = SAMPLES.find((s) => s.id === id);
    if (!next || id === sample.id) return;
    sample = next;
    quizState = { solved: false, wrong: new Set() };
    slideEl.innerHTML = sample.svg;
    fieldEl.classList.toggle("micro-field-orchid", sample.orchid);
    fieldEl.setAttribute("aria-label", `مجال رؤية المجهر: ${sample.titleAr}`);
    instrumentSampleEl.textContent = sample.titleAr;
    for (const [key, btn] of Object.entries(sampleButtons)) {
      const active = key === id;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    }
    renderLinks();
    renderDetails();
    renderQuiz();
    applyOptics();
    renderObservation();
  }

  function setObjective(value) {
    if (!OBJECTIVES.some((o) => o.value === value)) return;
    objective = value;
    for (const [key, btn] of Object.entries(objectiveButtons)) {
      btn.setAttribute("aria-pressed", Number(key) === value ? "true" : "false");
    }
    applyOptics();
    renderDetails();
    renderObservation();
  }

  function resetOptics() {
    focus = SHARP_FOCUS;
    light = DEFAULT_LIGHT;
    focusInput.value = String(focus);
    lightInput.value = String(light);
    applyOptics();
    renderObservation();
  }

  function renderLinks() {
    linksHost.replaceChildren(
      ...sample.links.map((link) =>
        h("a", { class: "btn btn-ghost btn-sm", href: link.href }, icon(link.iconName), link.label),
      ),
    );
  }

  /* ------------------------------- Layout ---------------------------- */

  slideEl.innerHTML = sample.svg;
  fieldEl.setAttribute("aria-label", `مجال رؤية المجهر: ${sample.titleAr}`);
  instrumentSampleEl.textContent = sample.titleAr;
  sampleButtons[sample.id].classList.add("is-active");
  sampleButtons[sample.id].setAttribute("aria-pressed", "true");
  renderLinks();
  renderDetails();
  renderQuiz();
  applyOptics();
  renderObservation();

  const instrumentCard = h(
    "div",
    { class: "card micro-card" },
    h(
      "div",
      { class: "micro-instrument" },
      h(
        "div",
        { class: "micro-instrument-top" },
        h("span", { style: { display: "inline-flex", "align-items": "center", gap: "0.4rem" } }, icon("microscope"), "ML-Micro • مجهر ميدليرن الافتراضي"),
        h("span", { class: "micro-led" }, "الضوء"),
      ),
      fieldEl,
      h("div", { class: "micro-instrument-bottom" }, instrumentSampleEl, readoutEl),
    ),
    h(
      "div",
      { class: "micro-controls" },
      h(
        "div",
        { class: "micro-control-group" },
        h("div", { class: "micro-control-label" }, "العدسة الشيئية", h("span", null, "10× عينية ثابتة")),
        seg,
      ),
      h(
        "div",
        { class: "micro-controls-row" },
        h(
          "div",
          { class: "micro-control-group" },
          h("div", { class: "micro-control-label" }, "ضبط البؤرة (Focus)", focusStatusEl),
          focusInput,
        ),
        h(
          "div",
          { class: "micro-control-group" },
          h("div", { class: "micro-control-label" }, "شدة الضوء (Light)", lightValueEl),
          lightInput,
        ),
      ),
      h(
        "div",
        { class: "row", style: { "justify-content": "space-between" } },
        h("span", { class: "hint", style: { flex: "1 1 220px" } }, icon("info"), " بدّل العدسة لترى كيف يضيق مجال الرؤية وتظهر تفاصيل أدق. جرّب أن تخرج عن البؤرة ثم أعد ضبطها."),
        h("button", { class: "btn btn-ghost btn-sm", type: "button", onClick: resetOptics }, icon("refresh"), "ضبط تلقائي"),
      ),
    ),
    h(
      "div",
      { class: "micro-observation" },
      h("h3", { style: { display: "flex", "align-items": "center", gap: "0.4rem" } }, icon("eye"), "ماذا تلاحظ الآن؟"),
      obsMetaEl,
      obsTextEl,
    ),
  );

  const detailsCard = h(
    "section",
    { class: "card card-pad", "aria-labelledby": "sample-picker-title" },
    h(
      "h2",
      { class: "h3", id: "sample-picker-title", style: { "margin-bottom": "0.25rem", display: "flex", "align-items": "center", gap: "0.4rem" } },
      icon("microscope"),
      "الشرائح المتاحة",
    ),
    h("p", { class: "small muted", style: { "margin-bottom": "0.65rem", "line-height": "1.8" } }, "ثلاث شرائح تعليمية مرسومة خصيصًا لهذا المختبر. اختر شريحة ثم عدّل العدسة والبؤرة والضوء."),
    sampleGrid,
    h("div", { style: { "margin-top": "0.8rem" } }, detailHost),
  );

  const sideInfoCard = h(
    "section",
    { class: "card card-pad", "aria-label": "أسئلة وروابط مرتبطة" },
    quizHost,
    h("hr", { style: { border: "0", "border-top": "1px dashed var(--line)", margin: "0.9rem 0 0.7rem" } }),
    h("h3", { style: { display: "flex", "align-items": "center", gap: "0.4rem", "font-size": "0.92rem" } }, icon("book"), "اربط المشاهدة بالدرس"),
    linksHost,
    h(
      "p",
      { class: "hint", style: { "margin-top": "0.75rem" } },
      "شفافية: هذا المجهر محاكاة تعليمية برسوم SVG أصلية وليست صورًا مجهرية حقيقية؛ الأشكال والأحجام مبسطة لأغراض التعلّم.",
    ),
  );

  return h(
    "div",
    { class: "container page" },
    crumbs([
      { label: "الرئيسية", href: "/" },
      { label: "المختبرات التفاعلية", href: "/labs" },
      { label: "المجهر الافتراضي" },
    ]),
    pageHead({
      eyebrow: "المجهر الافتراضي",
      title: "انظر داخل الخلية… واضبط البؤرة بنفسك",
      text: "بدّل بين ثلاث شرائح، وغيّر العدسة الشيئية لترى كيف يتغير مجال الرؤية ومستوى التفاصيل، ثم اضبط البؤرة وشدة الضوء. كل شريحة ترسمها أكواد SVG أصلية داخل المشروع.",
      actions: [
        h("a", { class: "btn btn-ghost", href: "/labs" }, icon("arrowRight"), "كل المختبرات"),
        h("a", { class: "btn btn-primary", href: "/lessons/cell-unit-of-life" }, icon("book"), "درس الخلية"),
      ],
    }),
    h("div", { class: "micro-shell" }, instrumentCard, h("div", { class: "micro-side" }, detailsCard, sideInfoCard)),
  );
}
