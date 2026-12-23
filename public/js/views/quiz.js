import {
  h,
  icon,
  richText,
  toast,
  subjectBadge,
  formatDate,
  withBusy,
} from "../ui.js";
import { apiGet, apiPost, fetchOverview } from "../api.js";
import { radialGauge } from "../charts.js";
import { crumbs, richBlocks, refLinks, missingBlock } from "./shared.js";

const OPTION_KEYS = ["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح", "ط", "ي"];
const TYPE_LABELS = {
  mcq: "اختيار من متعدد",
  boolean: "صح أو خطأ",
  multi: "اختيار متعدد",
};

function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  if (total < 60) return `${total} ثانية`;
  const mins = Math.floor(total / 60);
  const rest = total % 60;
  return rest ? `${mins} د ${rest} ث` : `${mins} دقيقة`;
}

function makeBackLink() {
  return h("a", { class: "btn btn-ghost btn-sm", href: "/quizzes" }, icon("arrowRight"), "بنك الاختبارات");
}

export async function quizView(ctx) {
  const setId = ctx.params.setId;

  const [quizData, overview] = await Promise.all([apiGet("/api/quizzes"), fetchOverview()]);
  const setMeta = (quizData.sets ?? []).find((s) => s.id === setId);
  if (!setMeta) {
    return missingBlock({
      iconName: "quiz",
      title: "هذا الاختبار غير موجود",
      message: "ربما تغيّر رابط الاختبار أو أن المعرّف غير مكتمل. يمكنك العودة إلى بنك الاختبارات واختيار اختبار من المسار.",
      backHref: "/quizzes",
      backLabel: "العودة إلى بنك الاختبارات",
    });
  }

  const subjectLookup = new Map((overview.subjects ?? []).map((s) => [s.id, s]));
  if (setMeta.subject?.id && !subjectLookup.has(setMeta.subject.id)) subjectLookup.set(setMeta.subject.id, setMeta.subject);
  const subjectForMeta = setMeta.subject ?? (setMeta.subjectId ? subjectLookup.get(setMeta.subjectId) : null) ?? null;

  ctx.setTitle(setMeta.titleAr);

  let start;
  try {
    start = await apiPost(`/api/quizzes/${encodeURIComponent(setId)}/attempts`, {});
  } catch (error) {
    if (error?.status === 404) {
      return missingBlock({
        iconName: "quiz",
        title: "هذا الاختبار غير موجود",
        message: "ربما حُذف الاختبار أو تغيّر رابطه. اختر اختبارًا آخر من بنك الاختبارات.",
        backHref: "/quizzes",
        backLabel: "العودة إلى بنك الاختبارات",
      });
    }
    throw error;
  }

  /* -------------------------------- State -------------------------------- */

  let attempt = start.attempt;
  let questions = [];
  let currentIndex = 0;
  let busy = false;
  let busyKind = null; // "answer" | "finish" | null
  let pendingSingle = null;
  let finished = false;
  const drafts = new Map(); // questionId → Set<optionIndex> for unanswered multi-select questions

  function normalizeAnswer(raw, questionId) {
    if (!raw || typeof raw !== "object") return null;
    return {
      questionId: raw.questionId ?? questionId,
      selected: Array.isArray(raw.selected) ? raw.selected : [],
      isCorrect: Boolean(raw.isCorrect),
      correct: Array.isArray(raw.correct) ? raw.correct : [],
      explanation: raw.explanation ?? "",
      refs: Array.isArray(raw.refs) ? raw.refs : [],
      misconception: raw.misconception ?? null,
      answeredAt: raw.answeredAt ?? null,
    };
  }

  function normalizeQuestion(raw, index) {
    const number = Number.isInteger(raw?.number) ? raw.number : index + 1;
    return {
      id: raw.id,
      type: raw.type,
      prompt: raw.prompt,
      options: Array.isArray(raw.options) ? raw.options : [],
      subjectId: raw.subjectId ?? setMeta.subjectId ?? "",
      lessonSlug: raw.lessonSlug ?? setMeta.lessonSlug ?? null,
      number,
      answer: normalizeAnswer(raw.answer, raw.id),
    };
  }

  function applyHydration(viewQuestions, { keepCurrent = false } = {}) {
    questions = (viewQuestions ?? []).map((q, index) => normalizeQuestion(q, index));
    drafts.clear();
    pendingSingle = null;
    finished = attempt.status === "completed";
    if (finished) return;
    if (keepCurrent) {
      if (currentIndex < 0) currentIndex = 0;
      if (currentIndex >= questions.length) currentIndex = Math.max(0, questions.length - 1);
    } else {
      const firstUnanswered = questions.findIndex((q) => !q.answer);
      currentIndex = firstUnanswered >= 0 ? firstUnanswered : Math.max(0, questions.length - 1);
    }
  }

  if (start.resumed || attempt.answeredCount > 0) {
    const view = await apiGet(`/api/attempts/${attempt.id}`);
    attempt = view.attempt ?? attempt;
    applyHydration(view.questions ?? []);
  } else {
    applyHydration(start.questions ?? []);
  }

  /* --------------------------------- Shell ------------------------------- */

  const quizRoot = h("div", { class: "quiz-runner" });

  const runnerTop = h(
    "div",
    { class: "quiz-runner-top" },
    h(
      "div",
      { class: "quiz-runner-title" },
      h("h1", null, setMeta.titleAr),
      h(
        "div",
        { class: "meta" },
        subjectForMeta
          ? subjectBadge(subjectForMeta, true)
          : h("span", { class: "pill pill-gold tiny" }, icon("trophy"), "تحدٍّ يجمع كل المسارات"),
        h("span", { class: "pill pill-plain tiny" }, icon("quiz"), `${setMeta.questionCount ?? questions.length} أسئلة`),
        setMeta.type === "lesson" && setMeta.lessonTitleAr
          ? h("span", { class: "pill pill-plain tiny" }, icon("book"), setMeta.lessonTitleAr)
          : h("span", { class: "pill pill-plain tiny" }, icon("layers"), "التحدي التكاملي"),
      ),
    ),
    makeBackLink(),
  );

  const progressCard = h("section", { class: "card quiz-progress-card", "aria-label": "تقدّم الاختبار" });
  const runnerCard = h("section", { class: "card quiz-runner-card", "aria-label": "السؤال الحالي" });

  /* ------------------------------- Rendering ----------------------------- */

  function renderProgressCard() {
    const total = questions.length;
    const answered = questions.filter((q) => q.answer).length;
    const pct = total ? Math.round((answered / total) * 100) : 0;
    const dots = questions.map((q, index) => {
      const isCurrent = index === currentIndex;
      const stateClass = q.answer ? (q.answer.isCorrect ? " is-correct" : " is-wrong") : "";
      const label = `السؤال ${index + 1}${
        q.answer ? (q.answer.isCorrect ? " — إجابة صحيحة" : " — إجابة خاطئة") : isCurrent ? " — السؤال الحالي (بدون إجابة)" : " — لم تُجب عنه"
      }`;
      return h(
        "button",
        {
          class: `quiz-dot${isCurrent ? " is-current" : ""}${stateClass}`,
          type: "button",
          disabled: busy || (!q.answer && !isCurrent) || finished,
          title: label,
          "aria-label": label,
          "aria-current": isCurrent ? "step" : null,
          onClick: () => goTo(index),
        },
        String(index + 1),
      );
    });
    progressCard.replaceChildren(
      h(
        "div",
        { class: "quiz-progress-head" },
        h("span", null, "التقدّم: ", h("strong", null, `${answered} / ${total}`), " سؤالًا مُجابًا"),
        h("span", { class: "pct" }, `${pct}%`),
      ),
      h("div", { class: "quiz-dots", role: "group", "aria-label": "الانتقال بين أسئلة الاختبار" }, dots),
    );
  }

  function goTo(index, { allowUnanswered = false } = {}) {
    if (busy || index === currentIndex) return;
    const target = questions[index];
    if (!target) return;
    if (!target.answer && !allowUnanswered) return;
    currentIndex = index;
    pendingSingle = null;
    renderQuestion();
    renderProgressCard();
  }

  function renderQuestion() {
    if (attempt.status === "completed" || finished) {
      showResult();
      return;
    }
    const total = questions.length;
    const q = questions[currentIndex];
    if (!q) {
      runnerCard.replaceChildren(h("p", { class: "muted" }, "لا توجد أسئلة في هذه المحاولة."));
      return;
    }

    const answer = q.answer;
    const isMulti = q.type === "multi";
    const selectedSet = answer ? new Set(answer.selected) : null;
    const correctSet = answer ? new Set(answer.correct) : null;
    const draftSet = isMulti ? drafts.get(q.id) ?? null : null;

    const qSubject = subjectLookup.get(q.subjectId) ?? (q.subjectId && q.subjectId === setMeta.subjectId ? subjectForMeta : null);
    const metaChildren = [
      h("span", { class: "pill pill-teal tiny" }, icon("quiz"), `السؤال ${q.number} من ${total}`),
      h("span", { class: "pill pill-plain tiny" }, TYPE_LABELS[q.type] ?? "سؤال"),
      qSubject ? subjectBadge(qSubject, true) : null,
      setMeta.type === "integrative" ? h("span", { class: "pill pill-gold tiny" }, icon("trophy"), "تحدٍّ تكاملي") : null,
    ];

    const optionButtons = q.options.map((option, index) => {
      let optionClass = "option-btn";
      let markIcon = null;
      let chosen = false;
      if (answer) {
        chosen = selectedSet.has(index);
        const isRight = correctSet.has(index);
        if (isRight && chosen) {
          optionClass += " is-correct";
          markIcon = "check";
        } else if (isRight && !chosen) {
          optionClass += " is-missed";
          markIcon = "check";
        } else if (!isRight && chosen) {
          optionClass += " is-wrong";
          markIcon = "x";
        } else {
          optionClass += " is-dimmed";
        }
      } else if (isMulti) {
        chosen = Boolean(draftSet?.has(index));
        if (chosen) optionClass += " is-selected";
      } else if (pendingSingle === index) {
        chosen = true;
        optionClass += " is-selected";
      }

      const key = OPTION_KEYS[index] ?? String(index + 1);
      const attrs = {
        class: optionClass,
        type: "button",
        disabled: Boolean(answer) || busy,
        dataset: { index: String(index) },
        "aria-label": `${key}) ${option}`,
        onClick: () => onOptionClick(index),
      };
      if (isMulti) {
        attrs["aria-pressed"] = chosen ? "true" : "false";
      } else {
        attrs.role = "radio";
        attrs["aria-checked"] = chosen ? "true" : "false";
      }
      return h(
        "button",
        attrs,
        h("span", { class: "option-key", "aria-hidden": "true" }, key),
        h("span", { class: "option-text" }, richText(option)),
        markIcon ? h("span", { class: "option-mark", "aria-hidden": "true" }, icon(markIcon)) : null,
      );
    });

    let feedback = null;
    if (answer) {
      const correct = answer.isCorrect;
      feedback = h(
        "div",
        {
          class: `quiz-feedback ${correct ? "quiz-feedback-correct" : "quiz-feedback-wrong"}`,
          role: "status",
          "aria-live": "polite",
        },
        h(
          "div",
          { class: "feedback-head" },
          icon(correct ? "check" : "alert"),
          correct ? "إجابة صحيحة — أحسنت!" : "ليست الإجابة الصحيحة — لنفهم لماذا",
        ),
        h("div", { class: "feedback-expl" }, richBlocks(answer.explanation || "—")),
        !correct && answer.misconception?.labelAr
          ? h(
              "div",
              { class: "feedback-misconception" },
              icon("alert"),
              h("span", null, h("strong", null, "الفكرة الشائعة: "), answer.misconception.labelAr),
            )
          : null,
        answer.refs?.length
          ? h("div", { class: "feedback-refs" }, refLinks(answer.refs, "راجع المصادر:"))
          : null,
      );
    }

    const allAnswered = questions.every((item) => item.answer);
    let noteText = "";
    let actionNode = null;

    if (answer) {
      if (allAnswered) {
        noteText = "أجبت عن جميع الأسئلة. راجع التفسير ثم أنهِ الاختبار لعرض نتيجتك.";
        actionNode = h(
          "button",
          { class: "btn btn-accent", type: "button", disabled: busy, onClick: finishAttempt },
          icon(busy && busyKind === "finish" ? "clock" : "check"),
          busy && busyKind === "finish" ? "جارٍ إنهاء الاختبار…" : "إنهاء الاختبار وعرض النتيجة",
        );
      } else {
        const nextUnanswered = questions.findIndex((item) => !item.answer);
        noteText = answer.isCorrect
          ? "إجابة صحيحة. تابع إلى السؤال التالي."
          : "اقرأ التفسير جيدًا؛ يمكنك مراجعة أي سؤال مُجاب بالنقر على رقمه في الأعلى.";
        actionNode = h(
          "button",
          {
            class: "btn btn-primary",
            type: "button",
            disabled: busy,
            onClick: () => goTo(nextUnanswered, { allowUnanswered: true }),
          },
          icon("arrowLeft"),
          nextUnanswered === currentIndex + 1 ? "السؤال التالي" : "أكمل الأسئلة",
        );
      }
    } else if (isMulti) {
      const chosenCount = draftSet?.size ?? 0;
      noteText =
        busy && busyKind === "answer"
          ? "جارٍ تصحيح إجابتك…"
          : chosenCount > 0
            ? "راجع اختياراتك ثم اضغط «تحقق من الإجابة». التصحيح نهائي بعد الإرسال."
            : "اختر جميع الخيارات الصحيحة (أكثر من خيار ممكن) ثم اضغط «تحقق من الإجابة».";
      actionNode = h(
        "button",
        { class: "btn btn-primary", type: "button", disabled: busy || chosenCount === 0, onClick: submitMulti },
        icon(busy && busyKind === "answer" ? "clock" : "check"),
        busy && busyKind === "answer" ? "جارٍ التحقق…" : "تحقق من الإجابة",
      );
    } else {
      noteText =
        busy && busyKind === "answer"
          ? "جارٍ تصحيح إجابتك…"
          : "اختر إجابة واحدة؛ ستُصحَّح فورًا ويظهر التفسير. لا يمكن تغيير الإجابة بعد اختيارها.";
    }

    const actions = h(
      "div",
      { class: "quiz-actions" },
      h("span", { class: "quiz-actions-note" }, noteText),
      actionNode,
    );

    runnerCard.replaceChildren(
      h("div", { class: "quiz-qmeta" }, metaChildren),
      h("h2", { class: "quiz-prompt", id: "quiz-prompt" }, richText(q.prompt)),
      h(
        "div",
        {
          class: "options-list",
          role: isMulti ? "group" : "radiogroup",
          "aria-labelledby": "quiz-prompt",
          "aria-multiselectable": isMulti ? "true" : null,
        },
        optionButtons,
      ),
      feedback,
      actions,
    );
  }

  function mountRunner() {
    finished = false;
    quizRoot.className = "quiz-runner";
    quizRoot.replaceChildren(runnerTop, progressCard, runnerCard);
    renderProgressCard();
    renderQuestion();
  }

  /* ------------------------------- Actions ------------------------------- */

  function onOptionClick(index) {
    const q = questions[currentIndex];
    if (!q || q.answer || busy) return;
    if (q.type === "multi") {
      let draft = drafts.get(q.id);
      if (!draft) {
        draft = new Set();
        drafts.set(q.id, draft);
      }
      if (draft.has(index)) draft.delete(index);
      else draft.add(index);
      renderQuestion();
      const again = runnerCard.querySelector(`.option-btn[data-index="${index}"]`);
      if (again && !again.disabled) again.focus({ preventScroll: true });
    } else {
      submitAnswer([index]);
    }
  }

  function submitMulti() {
    const q = questions[currentIndex];
    if (!q || q.type !== "multi" || q.answer || busy) return;
    const draft = drafts.get(q.id);
    if (!draft || draft.size === 0) return;
    submitAnswer([...draft].sort((a, b) => a - b));
  }

  async function submitAnswer(selected) {
    const q = questions[currentIndex];
    if (!q || q.answer || busy) return;
    busy = true;
    busyKind = "answer";
    pendingSingle = q.type === "multi" ? null : selected.length === 1 ? selected[0] : null;
    renderProgressCard();
    renderQuestion();
    try {
      const data = await apiPost(`/api/attempts/${attempt.id}/answers`, {
        questionId: q.id,
        selected,
      });
      if (data?.attempt) attempt = data.attempt;
      q.answer = normalizeAnswer(
        {
          questionId: data?.questionId ?? q.id,
          selected: data?.selected ?? selected,
          isCorrect: data?.isCorrect,
          correct: data?.correct ?? [],
          explanation: data?.explanation ?? "",
          refs: data?.refs ?? [],
          misconception: data?.misconception ?? null,
          answeredAt: new Date().toISOString(),
        },
        q.id,
      );
      drafts.delete(q.id);
    } catch (error) {
      if (error?.code === "already_answered") {
        toast("سبق أن أجبت عن هذا السؤال؛ حدّثنا حالتك من الخادم.", "info");
        try {
          await syncFromServer();
          return;
        } catch (syncError) {
          toast(syncError?.message || "تعذّر تحديث المحاولة. حاول تحديث الصفحة.", "error");
        }
      } else {
        toast(error?.message || "تعذّر إرسال الإجابة. حاول مرة أخرى.", "error");
      }
    } finally {
      busy = false;
      busyKind = null;
      pendingSingle = null;
      if (!finished && attempt.status !== "completed") {
        renderProgressCard();
        renderQuestion();
      }
    }
  }

  async function syncFromServer() {
    const view = await apiGet(`/api/attempts/${attempt.id}`);
    attempt = view.attempt ?? attempt;
    applyHydration(view.questions ?? [], { keepCurrent: true });
    if (attempt.status === "completed" || finished) {
      showResult();
      return;
    }
    renderProgressCard();
    renderQuestion();
  }

  async function finishAttempt() {
    if (busy) return;
    const remaining = questions.filter((q) => !q.answer).length;
    if (remaining > 0) {
      toast(`أجب عن جميع الأسئلة أولًا (بقي ${remaining} ${remaining === 1 ? "سؤال" : "أسئلة"}).`, "info");
      const idx = questions.findIndex((q) => !q.answer);
      if (idx >= 0) goTo(idx, { allowUnanswered: true });
      return;
    }
    busy = true;
    busyKind = "finish";
    renderProgressCard();
    renderQuestion();
    try {
      const data = await apiPost(`/api/attempts/${attempt.id}/finish`, {});
      if (data?.attempt) attempt = data.attempt;
      busy = false;
      busyKind = null;
      applyHydration(data?.questions ?? [], { keepCurrent: false });
      if (attempt.status === "completed") {
        showResult();
      } else {
        renderProgressCard();
        renderQuestion();
      }
    } catch (error) {
      busy = false;
      busyKind = null;
      if (error?.code === "incomplete_attempt") {
        toast(error.message || "لم تُجب عن جميع الأسئلة بعد.", "error");
        try {
          await syncFromServer();
        } catch (syncError) {
          toast(syncError?.message || "تعذّر تحديث المحاولة. حاول تحديث الصفحة.", "error");
          if (!finished) {
            renderProgressCard();
            renderQuestion();
          }
        }
      } else {
        toast(error?.message || "تعذّر إنهاء الاختبار. حاول مرة أخرى.", "error");
        if (!finished) {
          renderProgressCard();
          renderQuestion();
        }
      }
    }
  }

  /* -------------------------------- Result ------------------------------- */

  function optionLabels(q, indices) {
    if (!indices?.length) return "";
    return indices
      .map((i) => {
        const key = OPTION_KEYS[i] ?? String(i + 1);
        return `${key}) ${q.options[i] ?? ""}`;
      })
      .join("، ");
  }

  function reviewItem(q, index) {
    const answer = q.answer;
    const subject = subjectLookup.get(q.subjectId) ?? (q.subjectId && q.subjectId === setMeta.subjectId ? subjectForMeta : null);
    const userLabels = answer ? optionLabels(q, answer.selected) : "";
    const correctLabels = answer ? optionLabels(q, answer.correct) : "";
    return h(
      "article",
      { class: "review-item" },
      h(
        "div",
        { class: "review-item-head" },
        h("span", { class: "pill pill-plain tiny" }, `السؤال ${index + 1}`),
        answer
          ? h(
              "span",
              { class: `pill tiny ${answer.isCorrect ? "pill-ok" : "pill-danger"}` },
              icon(answer.isCorrect ? "check" : "x"),
              answer.isCorrect ? "إجابة صحيحة" : "إجابة خاطئة",
            )
          : h("span", { class: "pill pill-plain tiny" }, "لم تُجب"),
        h("span", { class: "pill pill-plain tiny" }, TYPE_LABELS[q.type] ?? "سؤال"),
        subject ? subjectBadge(subject, true) : null,
      ),
      h("div", { class: "review-prompt" }, richText(q.prompt)),
      answer
        ? answer.isCorrect
          ? h("div", { class: "review-answer user-right" }, h("strong", null, "إجابتك الصحيحة: "), userLabels || "—")
          : [
              h("div", { class: "review-answer user-wrong" }, h("strong", null, "إجابتك: "), userLabels || "—"),
              h("div", { class: "review-answer" }, h("strong", null, "الإجابة الصحيحة: "), correctLabels),
            ]
        : h("div", { class: "review-answer" }, "لم تُجب عن هذا السؤال."),
      answer && !answer.isCorrect && answer.misconception?.labelAr
        ? h(
            "div",
            { class: "feedback-misconception" },
            icon("alert"),
            h("span", null, h("strong", null, "الفكرة الشائعة: "), answer.misconception.labelAr),
          )
        : null,
      answer
        ? h("div", { class: "review-expl" }, h("strong", null, "التفسير:"), richBlocks(answer.explanation || "—"))
        : null,
      answer?.refs?.length
        ? h("div", { class: "feedback-refs" }, refLinks(answer.refs, "المصادر:"))
        : null,
    );
  }

  function showResult() {
    finished = true;
    busy = false;
    busyKind = null;
    pendingSingle = null;

    const total = questions.length;
    const correctCount = attempt.correctCount ?? questions.filter((q) => q.answer?.isCorrect).length;
    const score = attempt.score ?? (total ? Math.round((correctCount / total) * 1000) / 10 : 0);
    const wrongCount = Math.max(0, total - correctCount);
    const gaugeColor = score >= 80 ? "var(--ok)" : score >= 60 ? "var(--accent)" : "var(--danger)";
    const heading =
      score >= 85
        ? "إتقان ممتاز — أحسنت!"
        : score >= 70
          ? "أداء قوي… واصل التقدّم"
          : score >= 50
            ? "أساس جيد يحتاج تثبيتًا"
            : "هنا تبدأ القفزة الحقيقية";
    let message = `أجبت إجابة صحيحة عن ${correctCount} من ${total} سؤالًا (${score}%). `;
    if (score >= 85) {
      message += "الفهم واضح ومترابط. راجع التفسيرات أدناه لتثبيت ما تعرفه، ثم تابع إلى الدرس التالي أو التحدي التكاملي.";
    } else if (score >= 70) {
      message += "أساسك قوي، وبعض الأفكار تحتاج تثبيتًا. راجع الأسئلة الخاطئة وتفسيرها ثم أعد المحاولة لرفع أفضل نتيجة.";
    } else if (score >= 50) {
      message += "فهمك للأساسيات موجود، لكن الأفكار الشائعة أدناه تحتاج مراجعة هادئة. اقرأ التفسيرات وارجع إلى الدرس المرتبط ثم أعد المحاولة.";
    } else {
      message += "لا بأس؛ كل خطأ هنا يخبرك بالضبط بما تحتاج مراجعته. اقرأ التفسيرات، ارجع إلى الدرس، ثم أعد المحاولة بثقة.";
    }
    message +=
      setMeta.type === "integrative"
        ? " نتيجة التحدي التكاملي محفوظة في حسابك وتُعرض منفصلة عن متوسط إتقان الدروس."
        : " أفضل نتيجة لك في هذا الاختبار تمثل 60% من إتقان الدرس.";

    const resultStat = (iconName, label, value) =>
      h("span", { class: "result-stat" }, icon(iconName), `${label} `, h("b", null, value));

    const resultHead = h(
      "section",
      { class: "card result-head", "aria-labelledby": "result-title" },
      h(
        "div",
        { class: "result-gauge" },
        radialGauge({ value: score, size: 164, label: "درجتك", color: gaugeColor }),
      ),
      h(
        "div",
        { class: "result-copy" },
        h("span", { class: "eyebrow" }, setMeta.titleAr),
        h("h1", { id: "result-title", tabindex: "-1" }, heading),
        h("p", null, message),
        h(
          "div",
          { class: "result-stats" },
          resultStat("check", "صحيحة", `${correctCount} / ${total}`),
          resultStat("x", "خاطئة", String(wrongCount)),
          resultStat("clock", "المدة", formatDuration(attempt.durationSeconds ?? 0)),
          attempt.completedAt ? resultStat("target", "أُنجز في", formatDate(attempt.completedAt, true)) : null,
        ),
      ),
    );

    const retakeBtn = h("button", { class: "btn btn-primary", type: "button" }, icon("refresh"), "أعد المحاولة");
    retakeBtn.addEventListener("click", () => retakeAttempt(retakeBtn));

    const resultActions = h(
      "div",
      { class: "result-actions" },
      retakeBtn,
      h("a", { class: "btn btn-ghost", href: "/quizzes" }, icon("quiz"), "بنك الاختبارات"),
      h("a", { class: "btn btn-ghost", href: "/progress" }, icon("chart"), "لوحة تقدّمي"),
      setMeta.lessonSlug
        ? h("a", { class: "btn btn-ghost", href: `/lessons/${encodeURIComponent(setMeta.lessonSlug)}` }, icon("book"), "راجع الدرس")
        : null,
    );

    const reviewHead = h(
      "div",
      { class: "chart-head" },
      h(
        "div",
        null,
        h("h2", { class: "h3" }, icon("eye"), "مراجعة كل سؤال وتفسيره"),
        h("small", null, "راجع إجابتك، الإجابة الصحيحة، التفسير، الفكرة الشائعة إن أخطأت، والمصادر."),
      ),
    );
    const reviewList = h(
      "div",
      { class: "review-list" },
      questions.map((q, index) => reviewItem(q, index)),
    );

    quizRoot.className = "quiz-result";
    quizRoot.replaceChildren(
      h("div", { class: "row", style: { "margin-bottom": "0.8rem" } }, makeBackLink()),
      resultHead,
      resultActions,
      reviewHead,
      reviewList,
    );
    window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      quizRoot.querySelector("#result-title")?.focus({ preventScroll: true });
    });
  }

  function retakeAttempt(btn) {
    if (busy) return;
    withBusy(btn, async () => {
      busy = true;
      busyKind = null;
      try {
        const started = await apiPost(`/api/quizzes/${encodeURIComponent(setId)}/attempts`, {});
        attempt = started.attempt;
        finished = false;
        if (started.resumed || attempt.answeredCount > 0) {
          const view = await apiGet(`/api/attempts/${attempt.id}`);
          attempt = view.attempt ?? attempt;
          applyHydration(view.questions ?? [], { keepCurrent: false });
        } else {
          applyHydration(started.questions ?? [], { keepCurrent: false });
        }
      } catch (error) {
        toast(error?.message || "تعذّر بدء محاولة جديدة. حاول مرة أخرى.", "error");
        return;
      } finally {
        busy = false;
        busyKind = null;
      }
      if (attempt.status === "completed") {
        showResult();
        return;
      }
      mountRunner();
      window.scrollTo(0, 0);
    });
  }

  /* --------------------------------- Page -------------------------------- */

  const page = h(
    "div",
    { class: "container page" },
    crumbs([
      { label: "بنك الاختبارات", href: "/quizzes" },
      { label: setMeta.titleAr },
    ]),
    quizRoot,
  );

  if (attempt.status === "completed") showResult();
  else mountRunner();

  return page;
}
