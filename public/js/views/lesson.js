import {
  h,
  icon,
  setSubjectVars,
  subjectBadge,
  evidenceBadge,
  richText,
  scorePill,
  bar,
  formatDate,
  toast,
  setButtonLoading,
} from "../ui.js";
import { apiGet, apiPost } from "../api.js";
import { store } from "../store.js";
import { crumbs, refLinks, missingBlock } from "./shared.js";

function calcMastery(p) {
  return Math.round((0.4 * (p.completed ? 1 : 0) + 0.6 * ((p.bestScore ?? 0) / 100)) * 1000) / 10;
}

export async function lessonView(ctx) {
  const slug = ctx.params.slug;
  let loaded;
  try {
    loaded = await apiGet(`/api/lessons/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error?.status === 404) {
      return missingBlock({
        iconName: "book",
        title: "هذا الدرس غير موجود",
        message: "ربما تغيّر رابط الدرس أو أن العنوان غير مكتمل. يمكنك العودة إلى المنهج التدريجي واختيار درس من المسار.",
      });
    }
    throw error;
  }

  const { lesson, neighbors, userProgress } = loaded;
  ctx.setTitle(`${lesson.titleAr} — ${lesson.subjectTitleAr}`);

  let progress = {
    completed: Boolean(userProgress?.completed),
    completedAt: userProgress?.completedAt ?? null,
    bestScore: userProgress?.bestScore ?? null,
    attempts: userProgress?.attempts ?? 0,
    lastViewedAt: userProgress?.lastViewedAt ?? null,
    lastCompletedAt: userProgress?.lastCompletedAt ?? null,
    mastery: userProgress?.mastery ?? 0,
    inProgressAttemptId: userProgress?.inProgressAttemptId ?? null,
  };

  const lessonUrl = `/lessons/${encodeURIComponent(slug)}`;
  const quizUrl = `/quiz/${encodeURIComponent(slug)}`;
  const loginUrl = `/login?next=${encodeURIComponent(lessonUrl)}`;
  const subjectVars = { color: lesson.subjectColor, soft: lesson.subjectSoft };

  /* ----------------------------- Hero section ----------------------------- */

  const heroSide = h("div", { class: "lesson-hero-side" });
  const hero = setSubjectVars(
    h(
      "section",
      { class: "lesson-hero" },
      h(
        "div",
        { class: "lesson-hero-main" },
        h(
          "div",
          { class: "chips-row", style: { "margin-bottom": "0.55rem" } },
          h(
            "a",
            { href: `/subjects/${encodeURIComponent(lesson.subjectId)}`, style: { "text-decoration": "none" }, "aria-label": `مادة ${lesson.subjectTitleAr}` },
            subjectBadge({ titleAr: lesson.subjectTitleAr, color: lesson.subjectColor, soft: lesson.subjectSoft }),
          ),
          h("span", { class: "pill pill-plain tiny" }, icon("layers"), `المرحلة ${lesson.stage} • ${lesson.stageTitleAr}`),
        ),
        h("h1", { class: "lesson-title" }, lesson.titleAr),
        h("div", { class: "lesson-title-en en", dir: "ltr" }, lesson.titleEn),
        h("p", { class: "lesson-summary" }, lesson.summary),
        h(
          "div",
          { class: "lesson-meta-pills" },
          h("span", { class: "pill" }, icon("clock"), `${lesson.duration} دقيقة قراءة`),
          h("span", { class: "pill" }, icon("book"), `${lesson.sectionCount} أقسام`),
          h("span", { class: "pill" }, icon("molecule"), `${lesson.glossaryCount} مصطلحات`),
          h("span", { class: "pill pill-teal" }, icon("quiz"), `${lesson.questionCount} أسئلة اختبار`),
          lesson.tutorConceptId
            ? h("span", { class: "pill pill-gold" }, icon("chat"), "مدعوم بحوار سقراطي")
            : null,
        ),
      ),
      heroSide,
    ),
    subjectVars,
  );

  /* -------------------------- Reading toolbar ----------------------------- */

  const article = setSubjectVars(
    h(
      "article",
      { class: "lesson-article", id: "lesson-content", "aria-label": `محتوى درس ${lesson.titleAr}` },
      h(
        "div",
        { class: "lesson-article-inner" },
        h(
          "section",
          { class: "objectives-card", "aria-labelledby": "objectives-title" },
          h("h2", { id: "objectives-title" }, icon("target"), "أهداف الدرس"),
          h("ol", null, (lesson.objectives ?? []).map((o) => h("li", null, richText(o)))),
        ),
        (lesson.sections ?? []).map((section, index) =>
          h(
            "section",
            { class: "lesson-section", id: `section-${index + 1}`, "aria-labelledby": `section-heading-${index + 1}` },
            h(
              "div",
              { class: "lesson-section-head" },
              h(
                "h2",
                { id: `section-heading-${index + 1}` },
                h("span", { class: "lesson-section-index", "aria-hidden": "true" }, String(index + 1)),
                h("span", null, section.heading),
              ),
              evidenceBadge(section.evidence),
            ),
            h(
              "div",
              { class: "lesson-section-body" },
              (section.body ?? []).map((paragraph) => h("p", null, richText(paragraph))),
              section.bullets?.length
                ? h("ul", { class: "lesson-bullets" }, section.bullets.map((bullet) => h("li", null, richText(bullet))))
                : null,
              section.note
                ? h("div", { class: "section-note" }, icon("lightbulb"), h("span", null, richText(section.note)))
                : null,
            ),
            section.refs?.length
              ? h("div", { class: "section-foot" }, refLinks(section.refs, "المصادر:"))
              : null,
          ),
        ),
        h(
          "div",
          { class: "connections-card", style: { "margin-top": "1.8rem" } },
          h("span", { class: "conn-icon" }, icon("layers")),
          h(
            "div",
            { class: "grow" },
            h("h2", null, "روابط مع دروس أخرى"),
            h("p", null, richText(lesson.connections)),
          ),
        ),
      ),
    ),
    subjectVars,
  );

  let readingSize = 1.03;
  const fontSizeLabel = h("span", { class: "tiny muted", "aria-live": "polite" }, "حجم الخط 100%");
  const changeFont = (delta) => {
    readingSize = Math.max(0.9, Math.min(1.3, Math.round((readingSize + delta) * 100) / 100));
    article.style.setProperty("--reading-size", `${readingSize}rem`);
    fontSizeLabel.textContent = `حجم الخط ${Math.round((readingSize / 1.03) * 100)}%`;
  };
  const toolbar = h(
    "div",
    { class: "lesson-toolbar" },
    h("span", { style: { display: "inline-flex", "align-items": "center", gap: "0.4rem" } }, icon("book"), "درس تفاعلي", h("span", { class: "dot-sep" }, "•"), "يمكنك تكبير الخط أو طباعة الدرس"),
    h(
      "div",
      { class: "tools" },
      fontSizeLabel,
      h("button", { class: "tool-btn", type: "button", "aria-label": "تصغير حجم خط القراءة", onClick: () => changeFont(-0.06) }, "أ−"),
      h("button", { class: "tool-btn", type: "button", "aria-label": "تكبير حجم خط القراءة", onClick: () => changeFont(0.06) }, "أ+"),
      h("button", { class: "tool-btn", type: "button", onClick: () => window.print() }, icon("download"), "طباعة"),
    ),
  );

  /* ---------------------------- Dynamic pieces ----------------------------- */

  const calloutHost = h("div");
  const quizCtaHost = h("div");

  function buildProgressPanel() {
    const started = Boolean(
      progress.completed || progress.lastViewedAt || progress.attempts > 0 || (progress.mastery ?? 0) > 0,
    );
    const statusText = progress.completed ? "أكملت الدرس" : started ? "قيد التعلّم" : "لم تبدأ بعد";
    const statusIcon = progress.completed ? "check" : started ? "clock" : "play";
    const statusClass = progress.completed ? "is-done" : started ? "is-progress" : "is-new";
    const mastery = Math.round(progress.mastery ?? 0);

    let action;
    if (!store.user) {
      action = h("a", { class: "btn btn-primary btn-sm", href: loginUrl }, icon("login"), "سجّل الدخول لإكمال الدرس");
    } else if (!progress.completed) {
      const btn = h(
        "button",
        { class: "btn btn-primary btn-sm", type: "button", onClick: () => completeLesson(btn) },
        icon("check"),
        "أكملت قراءة الدرس",
      );
      action = btn;
    } else if (progress.inProgressAttemptId) {
      action = h("a", { class: "btn btn-primary btn-sm", href: quizUrl }, icon("quiz"), "أكمل الاختبار الجاري");
    } else {
      action = h("a", { class: "btn btn-ghost btn-sm", href: quizUrl }, icon("refresh"), "أعد الاختبار");
    }

    return h(
      "div",
      { class: "lesson-progress-panel" },
      h("span", { class: "lp-title" }, icon("target"), "تقدّمك في الدرس"),
      h("span", { class: `lp-status ${statusClass}` }, icon(statusIcon), statusText),
      h(
        "div",
        { class: "lp-row" },
        h("span", null, "أفضل نتيجة اختبار"),
        progress.bestScore !== null ? scorePill(progress.bestScore) : h("span", { class: "tiny muted" }, "لم تُختبر بعد"),
      ),
      h(
        "div",
        { class: "lp-row" },
        h("span", null, "إتقان الدرس"),
        h("strong", null, `${mastery}%`),
      ),
      bar(mastery, { label: `إتقان الدرس ${mastery}%` }),
      progress.completed && progress.completedAt
        ? h("span", { class: "tiny muted" }, `اكتمل في ${formatDate(progress.completedAt)}`)
        : null,
      action,
      h(
        "p",
        { class: "hint", style: { "margin-top": "0.1rem" } },
        store.user
          ? progress.completed
            ? "الاختبار يمثل 60% من إتقان الدرس؛ أعد المحاولة لتحسين أفضل نتيجة."
            : "اقرأ الدرس ثم اضغط الزر ليُحتسب الإكمال."
          : "قراءة الدروس متاحة للجميع، وحفظ التقدّم يحتاج جلسة زائر أو حساب طالب.",
      ),
    );
  }

  function buildHeroSide() {
    heroSide.replaceChildren(
      ...[
        buildProgressPanel(),
        !store.user
          ? h(
              "p",
              { class: "hint", style: { "padding-inline": "0.3rem" } },
              icon("info"),
              " ",
              h("a", { href: loginUrl, style: { "text-decoration": "underline", "text-underline-offset": "3px" } }, "ادخل كزائر"),
              " لحفظ تقدّمك دون بريد إلكتروني.",
            )
          : null,
      ].filter(Boolean),
    );
  }

  function buildCompletionCallout() {
    if (!progress.completed) return null;
    const nextLabel = progress.inProgressAttemptId ? "أكمل الاختبار الجاري" : progress.bestScore !== null ? "أعد الاختبار وحسّن نتيجتك" : "اختبر فهمك الآن";
    return h(
      "div",
      { class: "complete-callout" },
      icon("check"),
      h(
        "div",
        { class: "grow" },
        h("strong", null, "أكملت هذا الدرس"),
        h("div", { class: "small" }, "الخطوة التالية: اختبر فهمك بأسئلة الدرس لتثبيت المفاهيم ورفع نسبة الإتقان."),
      ),
      h("a", { class: "btn btn-primary btn-sm", href: quizUrl }, icon("quiz"), nextLabel),
    );
  }

  function buildQuizCta() {
    const ctaLabel = progress.inProgressAttemptId
      ? "أكمل الاختبار الجاري"
      : progress.completed
        ? "أعد الاختبار"
        : "ابدأ الاختبار";
    return h(
      "section",
      { class: "lesson-aside-cta" },
      h("h3", null, "جاهز تختبر فهمك؟"),
      h(
        "p",
        null,
        `${lesson.questionCount} أسئلة على هذا الدرس مع تفسير فوري لكل إجابة وتصحيح للفكرة الشائعة وراء الخطأ.`,
      ),
      h("a", { class: "btn btn-primary", href: quizUrl }, icon("quiz"), ctaLabel),
      progress.bestScore !== null
        ? h("p", { class: "hint" }, `أفضل نتيجة لك: ${progress.bestScore}% — يمكنك دائماً إعادة المحاولة.`)
        : h("p", { class: "hint" }, "أول اختبار مكتمل يرفع إتقان الدرس بنسبة تصل إلى 60%."),
    );
  }

  function refreshDynamic() {
    buildHeroSide();
    calloutHost.replaceChildren(...[buildCompletionCallout()].filter(Boolean));
    quizCtaHost.replaceChildren(buildQuizCta());
  }

  async function completeLesson(btn) {
    if (!store.user) {
      ctx.navigate(loginUrl);
      return;
    }
    setButtonLoading(btn, true, "جارٍ الحفظ…");
    try {
      const res = await apiPost("/api/progress", { lessonSlug: slug, action: "complete" });
      const p = res?.progress ?? {};
      progress = {
        ...progress,
        completed: true,
        completedAt: p.completedAt ?? progress.completedAt ?? new Date().toISOString(),
        lastViewedAt: p.lastViewedAt ?? progress.lastViewedAt,
        bestScore: p.bestScore ?? progress.bestScore,
      };
      progress.mastery = calcMastery(progress);
      toast("أحسنت! سُجّل إكمال الدرس. اختبر فهمك الآن لتكتمل الصورة.", "success");
      refreshDynamic();
    } catch (error) {
      if (error?.status === 401) return;
      setButtonLoading(btn, false);
      toast(error?.message || "تعذّر حفظ إكمال الدرس. حاول مرة أخرى.", "error");
    }
  }

  /* -------------------------- Terms & references --------------------------- */

  const termsSection =
    lesson.keyTerms?.length
      ? h(
          "section",
          { class: "terms-section", "aria-labelledby": "terms-title" },
          h(
            "div",
            { class: "row-between" },
            h("h2", { class: "h3", id: "terms-title", style: { display: "flex", "align-items": "center", gap: "0.4rem" } }, icon("molecule"), "مصطلحات أساسية"),
            h("span", { class: "pill pill-plain tiny" }, icon("library"), `${lesson.keyTerms.length} مصطلحاً`),
          ),
          h(
            "div",
            { class: "terms-grid" },
            lesson.keyTerms.map((term) =>
              h(
                "div",
                { class: "term-card" },
                h("div", { class: "term-ar" }, term.ar),
                h("div", { class: "term-en", dir: "ltr", style: { "text-align": "start" } }, term.en),
                h("p", { class: "term-def" }, richText(term.definition)),
              ),
            ),
          ),
        )
      : null;

  const refsPanel =
    lesson.references?.length
      ? h(
          "section",
          { class: "surface-panel lesson-refs-card", "aria-labelledby": "lesson-refs-title" },
          h(
            "div",
            { class: "panel-head" },
            h("h2", { id: "lesson-refs-title" }, icon("library"), "مراجع هذا الدرس"),
            h("a", { class: "link-arrow small", href: "/references" }, "كل المراجع", icon("arrowLeft")),
          ),
          h(
            "div",
            { class: "lesson-refs-list" },
            lesson.references.map((ref) =>
              h(
                "div",
                { class: "lesson-ref-item" },
                h("a", { class: "ref-id", href: `/references#${encodeURIComponent(ref.id)}`, style: { "text-decoration": "none" } }, ref.id),
                h(
                  "div",
                  null,
                  h("strong", { dir: "ltr", style: { "unicode-bidi": "isolate" } }, ref.title),
                  h("span", { class: "muted" }, ` — ${ref.authors}، ${ref.edition} (${ref.year})`),
                ),
              ),
            ),
          ),
        )
      : null;

  /* ----------------------------- Neighbour nav ----------------------------- */

  const prev = neighbors?.previous;
  const next = neighbors?.next;
  const footerNav = h(
    "nav",
    { class: "lesson-footer-nav", "aria-label": "التنقل بين الدروس" },
    prev
      ? h(
          "a",
          { class: "lesson-nav-card", href: `/lessons/${encodeURIComponent(prev.slug)}`, rel: "prev" },
          h("small", null, icon("arrowRight"), "الدرس السابق"),
          h("strong", null, prev.titleAr),
        )
      : h("span", { class: "lesson-nav-empty", "aria-hidden": "true" }),
    next
      ? h(
          "a",
          { class: "lesson-nav-card lesson-nav-next", href: `/lessons/${encodeURIComponent(next.slug)}`, rel: "next" },
          h("small", null, "الدرس التالي", icon("arrowLeft")),
          h("strong", null, next.titleAr),
        )
      : h("span", { class: "lesson-nav-empty", "aria-hidden": "true" }),
  );

  /* -------------------------------- Aside ---------------------------------- */

  const toc = h(
    "nav",
    { class: "toc-card", "aria-labelledby": "toc-title" },
    h("h2", { id: "toc-title" }, icon("book"), "محتوى الدرس"),
    h(
      "div",
      { class: "toc-list" },
      (lesson.sections ?? []).map((section, index) =>
        h("a", { class: "toc-link", href: `#section-${index + 1}` }, section.heading),
      ),
    ),
    h("a", { class: "toc-link", href: "#lesson-content", style: { "margin-top": "0.3rem", "border-top": "1px dashed var(--line)", "border-radius": "0 0 9px 9px" } }, "العودة إلى بداية الدرس"),
  );

  const tutorCard = h(
    "section",
    { class: "lesson-aside-cta", style: { "--subject-soft": lesson.subjectSoft } },
    h("h3", null, "تريد أن تفهم بالسؤال؟"),
    h(
      "p",
      null,
      lesson.tutorConceptId
        ? "المعلّم السقراطي يبدأ معك حوارًا قصيرًا حول هذا الدرس: يسأل، يلمّح، ثم يشرح عند الحاجة."
        : "جرّب المعلّم السقراطي لتكتشف المفاهيم الأساسية بأسئلة متدرجة بدل القراءة الجاهزة.",
    ),
    h(
      "a",
      {
        class: "btn btn-ghost btn-sm",
        href: lesson.tutorConceptId ? `/tutor?concept=${encodeURIComponent(lesson.tutorConceptId)}` : "/tutor",
      },
      icon("chat"),
      "ابدأ حوارًا سقراطيًا",
    ),
  );

  const aside = h("aside", { class: "lesson-aside", "aria-label": "أدوات الدرس" }, toc, quizCtaHost, tutorCard);

  const mainCol = h(
    "div",
    { class: "lesson-main" },
    toolbar,
    article,
    calloutHost,
    termsSection,
    refsPanel,
    footerNav,
  );

  const root = setSubjectVars(
    h(
      "div",
      { class: "container page" },
      crumbs([
        { label: "الرئيسية", href: "/" },
        { label: "المنهج", href: "/curriculum" },
        { label: lesson.subjectTitleAr, href: `/subjects/${encodeURIComponent(lesson.subjectId)}` },
        { label: lesson.titleAr },
      ]),
      hero,
      h("div", { class: "lesson-layout" }, mainCol, aside),
    ),
    subjectVars,
  );

  refreshDynamic();

  // Record the view automatically for signed-in learners (guests included); failure is non-blocking.
  if (store.user) {
    apiPost("/api/progress", { lessonSlug: slug, action: "view" })
      .then((res) => {
        if (!progress.completed && res?.progress?.lastViewedAt && res.progress.lastViewedAt !== progress.lastViewedAt) {
          progress.lastViewedAt = res.progress.lastViewedAt;
          buildHeroSide();
        }
      })
      .catch(() => {});
  }

  return root;
}
