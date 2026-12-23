import { h, icon, richText, subjectBadge, scorePill, formatShortDate } from "../ui.js";

/** Breadcrumb trail. Items with href become links; the last item is the current page. */
export function crumbs(items) {
  const nav = h("nav", { class: "crumbs", "aria-label": "مسار التنقل" });
  items.forEach((item, index) => {
    if (index > 0) {
      nav.appendChild(h("span", { class: "sep", "aria-hidden": "true" }, icon("chevronLeft")));
    }
    if (item.href && index < items.length - 1) {
      nav.appendChild(h("a", { href: item.href }, item.label));
    } else {
      nav.appendChild(h("span", { class: item.href ? "" : "current", "aria-current": item.href ? null : "page" }, item.label));
    }
  });
  return nav;
}

/** Subject-like object reconstructed from a lesson summary (lists carry inline subject fields). */
export function subjectFromLesson(lesson) {
  return {
    id: lesson.subjectId,
    titleAr: lesson.subjectTitleAr,
    titleEn: lesson.subjectTitleEn,
    color: lesson.subjectColor,
    soft: lesson.subjectSoft,
    icon: lesson.subjectIcon,
  };
}

/**
 * Build the lesson card used in curriculum, subject pages and dashboards.
 * progressMap is the compact map from /api/curriculum (may be null for visitors).
 */
export function lessonCard(lesson, progressMap, extra = {}) {
  const p = progressMap?.[lesson.slug] ?? null;
  const started = Boolean(p && (p.attempts > 0 || p.mastery > 0));
  const status = p?.completed
    ? h("span", { class: "lesson-status" }, icon("check"), "مكتمل")
    : started
      ? h("span", { class: "lesson-status lesson-status-todo" }, icon("clock"), "قيد التعلّم")
      : h("span", { class: "lesson-status lesson-status-todo" }, icon("play"), "لم يبدأ");

  const side = h(
    "div",
    { class: "lesson-card-side" },
    status,
    h(
      "div",
      { class: "lesson-side-score" },
      p?.bestScore !== null && p?.bestScore !== undefined
        ? [h("span", { class: "tiny muted" }, "الاختبار"), scorePill(p.bestScore)]
        : h("span", { class: "tiny muted" }, p?.completed ? "لم يُختبر بعد" : "٣ أسئلة"),
    ),
    h("span", { class: "lesson-go" }, extra.cta || "افتح الدرس", icon("arrowLeft")),
  );

  return h(
    "a",
    {
      class: "card card-hover lesson-card",
      href: `/lessons/${encodeURIComponent(lesson.slug)}`,
      style: { "--subject": lesson.subjectColor, "--subject-soft": lesson.subjectSoft },
    },
    h("span", { class: "lesson-seq", "aria-hidden": "true" }, String(lesson.sequence).padStart(2, "0")),
    h(
      "div",
      { class: "lesson-card-main" },
      h(
        "div",
        { class: "lesson-card-badges" },
        subjectBadge(subjectFromLesson(lesson), true),
        h("span", { class: "pill pill-plain tiny" }, icon("layers"), `المرحلة ${lesson.stage}`),
        p?.completed ? h("span", { class: "pill pill-ok tiny" }, icon("check"), "مكتمل") : null,
      ),
      h("h3", { class: "lesson-card-title" }, lesson.titleAr),
      h("div", { class: "lesson-card-en en" }, lesson.titleEn),
      h("p", { class: "lesson-card-summary" }, lesson.summary),
      h(
        "div",
        { class: "lesson-card-meta" },
        h("span", null, icon("clock"), `${lesson.duration} دقيقة`),
        h("span", null, icon("quiz"), `${lesson.questionCount} أسئلة`),
        started || p?.completed
          ? h("span", null, icon("target"), p?.mastery ? `إتقان ${Math.round(p.mastery)}%` : "قيد التعلّم")
          : null,
      ),
    ),
    side,
  );
}

/** Turn plain text with **bold** markers and newlines into safe paragraphs / bullet lists. */
export function richBlocks(content) {
  const frag = document.createDocumentFragment();
  const blocks = String(content ?? "").replace(/\r\n/g, "\n").split(/\n{2,}/);
  for (const raw of blocks) {
    const lines = raw.split("\n").map((line) => line.trimEnd());
    let list = null;
    let paragraph = null;
    const flushParagraph = () => {
      if (!paragraph) return;
      frag.appendChild(paragraph);
      paragraph = null;
    };
    const flushList = () => {
      if (!list) return;
      frag.appendChild(list);
      list = null;
    };
    for (const line of lines) {
      const bullet = /^\s*(?:[-•*]|\d+[.)])\s+(.+)$/.exec(line);
      if (bullet) {
        flushParagraph();
        if (!list) list = h("ul");
        list.appendChild(h("li", null, richText(bullet[1])));
      } else if (!line.trim()) {
        flushParagraph();
        flushList();
      } else {
        flushList();
        if (!paragraph) paragraph = h("p");
        else paragraph.appendChild(document.createElement("br"));
        paragraph.appendChild(richText(line));
      }
    }
    flushParagraph();
    flushList();
  }
  if (!frag.childNodes.length) frag.appendChild(h("p", null, "…"));
  return frag;
}

/** Reference code chips linked to the references page. */
export function refLinks(ids, prefix = "المصادر:") {
  if (!ids || !ids.length) return null;
  return h(
    "span",
    { class: "section-refs" },
    h("span", null, prefix),
    ids.map((id) =>
      h("a", { class: "ref-chip", href: `/references#${encodeURIComponent(id)}`, title: `المرجع ${id}` }, id),
    ),
  );
}

/** Friendly inline page for unknown lessons/subjects/sets that should not blank the route. */
export function missingBlock({ iconName = "compass", title, message, backHref = "/curriculum", backLabel = "العودة إلى المنهج" }) {
  return h(
    "div",
    { class: "container narrow page" },
    h(
      "div",
      { class: "card error-card" },
      h("span", { class: "error-icon" }, icon(iconName)),
      h("h1", { class: "h2" }, title),
      h("p", { class: "muted" }, message),
      h(
        "div",
        { class: "error-actions" },
        h("a", { class: "btn btn-primary", href: backHref }, icon("arrowRight"), backLabel),
        h("a", { class: "btn btn-ghost", href: "/" }, "الرئيسية"),
      ),
    ),
  );
}

/**
 * Small, original SVG thumbnails used on the landing page and labs index.
 * They are decorative summaries, not the full interactive lab drawings.
 */
export function labThumb(id) {
  if (id === "cell") {
    return `<svg viewBox="0 0 300 160" role="img" aria-label="رسم توضيحي مبسّط لخلية">
      <defs><linearGradient id="lt-cell-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dff2ed"/><stop offset="1" stop-color="#fffdf9"/></linearGradient></defs>
      <rect width="300" height="160" rx="20" fill="url(#lt-cell-bg)"/>
      <ellipse cx="150" cy="82" rx="104" ry="58" fill="#cdebe4" stroke="#0c736b" stroke-width="3.2"/>
      <ellipse cx="150" cy="82" rx="92" ry="47" fill="#f4fbf9" opacity=".75"/>
      <circle cx="142" cy="80" r="27" fill="#8fc9c1" stroke="#0c736b" stroke-width="2.6"/>
      <circle cx="136" cy="76" r="9" fill="#0c736b" opacity=".75"/>
      <g fill="#d5643e" stroke="#9c3f20" stroke-width="1.6">
        <ellipse cx="73" cy="64" rx="16" ry="8" transform="rotate(-24 73 64)"/>
        <ellipse cx="213" cy="105" rx="17" ry="8.5" transform="rotate(18 213 105)"/>
        <ellipse cx="223" cy="58" rx="13" ry="7" transform="rotate(-54 223 58)"/>
      </g>
      <g fill="none" stroke="#0c736b" stroke-width="2.2" stroke-linecap="round" opacity=".65">
        <path d="M101 101c9 11 22 16 34 16s24-4 33-15"/>
        <path d="M186 76c8-2 16-8 21-17"/>
      </g>
      <g fill="#d9992a"><circle cx="170" cy="49" r="3.2"/><circle cx="190" cy="96" r="2.6"/><circle cx="108" cy="59" r="2.6"/></g>
    </svg>`;
  }
  if (id === "body") {
    return `<svg viewBox="0 0 300 160" role="img" aria-label="رسم توضيحي مبسّط لأجهزة الجسم">
      <defs><linearGradient id="lt-body-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4eef8"/><stop offset="1" stop-color="#fffdf9"/></linearGradient></defs>
      <rect width="300" height="160" rx="20" fill="url(#lt-body-bg)"/>
      <path d="M150 25c-15 0-25 10-25 25 0 8 3 14 7 19-11 5-22 12-29 25-6 12-9 27-10 43h22c1-15 3-27 8-36 3 16 9 30 20 42l7 8 7-8c11-12 17-26 20-42 5 9 7 21 8 36h22c-1-16-4-31-10-43-7-13-18-20-29-25 4-5 7-11 7-19 0-15-10-25-25-25Z" fill="#dbeaf8" stroke="#2f6ea5" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M130 82c-6-2-11-6-13-11 5 1 10 0 13-4 4 5 10 7 15 5-3 6-7 12-11 19-4 6-4 15-2 27 1 7 3 13 6 20 6-9 11-19 13-31 1-8 0-17-1-25-3-2-7-3-10-2-3 1-7 1-10 2Z" fill="#7fb5e2" opacity=".78"/>
      <path d="M174 86c8 2 16 7 21 15 4 7 6 17 7 29h-14c-1-10-2-18-5-24-2-6-6-12-12-17Z" fill="#86c9be" stroke="#0c736b" stroke-width="2.2"/>
      <path d="M164 88c-5 9-8 20-10 42" fill="none" stroke="#2f6ea5" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>
      <g transform="translate(150 75)"><path d="M0 11c-6-5-12-9-12-16a6.5 6.5 0 0 1 12-3.5A6.5 6.5 0 0 1 12-5c0 7-6 11-12 16Z" fill="#e07a5f" stroke="#ad4a28" stroke-width="1.6" transform="translate(0 -2)"/></g>
      <path d="M40 128h22l7-13 9 26 9-19 6 10h14" fill="none" stroke="#2f6ea5" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".65"/>
      <g fill="#2f6ea5" opacity=".5"><circle cx="252" cy="36" r="4"/><circle cx="262" cy="52" r="2.5"/><circle cx="40" cy="42" r="3"/></g>
    </svg>`;
  }
  return `<svg viewBox="0 0 300 160" role="img" aria-label="رسم توضيحي لمجهر">
    <defs><linearGradient id="lt-micro-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1dc"/><stop offset="1" stop-color="#fffdf9"/></linearGradient></defs>
    <rect width="300" height="160" rx="20" fill="url(#lt-micro-bg)"/>
    <g fill="none" stroke="#18302c" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M102 38h40l7 42h-54z" fill="#fbf1d9"/>
      <path d="M122 80 102 128"/>
      <path d="M62 137h142"/>
      <path d="M84 137c0-25 22-36 50-36h44c20 0 30 10 30 24v12"/>
    </g>
    <circle cx="201" cy="110" r="30" fill="#dff2ed" stroke="#0c736b" stroke-width="4"/>
    <circle cx="201" cy="110" r="20" fill="#fffdf9"/>
    <g fill="#67752d" stroke="#3d4718" stroke-width="1.2">
      <rect x="187" y="101" width="12" height="5" rx="2.5" transform="rotate(-24 187 101)"/>
      <rect x="201" y="112" width="13" height="5" rx="2.5" transform="rotate(18 201 112)"/>
      <rect x="204" y="97" width="9" height="4.4" rx="2.2" transform="rotate(58 204 97)"/>
      <circle cx="191" cy="117" r="2.8"/>
      <circle cx="213" cy="120" r="2.2"/>
    </g>
    <path d="M60 40h38l-5 12H65z" fill="#d5643e" stroke="#9c3f20" stroke-width="2.4" stroke-linejoin="round"/>
    <g fill="#0c736b" opacity=".5"><circle cx="250" cy="36" r="3.2"/><circle cx="261" cy="50" r="2"/><circle cx="46" cy="104" r="2.6"/></g>
  </svg>`;
}

export function dateShort(iso) {
  return formatShortDate(iso) || "";
}
