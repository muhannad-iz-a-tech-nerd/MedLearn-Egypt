import {
  h,
  icon,
  pageHead,
  bar,
  toast,
  confirmDialog,
  formatDate,
} from "../ui.js";
import { apiGet, apiPost, fetchOverview } from "../api.js";
import { crumbs, richBlocks } from "./shared.js";

const MAX_LEN = 1200;
const NEAR_LIMIT = 1100;

const KIND_META = {
  topic: { label: "بداية موضوع", iconName: "compass" },
  correct: { label: "إجابة صحيحة", iconName: "check" },
  misconception: { label: "تصحيح مفهوم شائع", iconName: "alert" },
  hint: { label: "تلميح", iconName: "lightbulb", cls: "msg-tag-hint" },
  "hint-limit": { label: "تدرّج في المساعدة", iconName: "lightbulb", cls: "msg-tag-hint" },
  scaffold: { label: "سؤال موجّه", iconName: "layers" },
  explain: { label: "شرح الفكرة", iconName: "book" },
  completed: { label: "أتقنت المفهوم", iconName: "trophy" },
  safety: { label: "تنبيه سلامة", iconName: "shield", cls: "msg-tag-safety" },
  identity: { label: "من أنا؟", iconName: "sparkles" },
  greeting: { label: "ترحيب", iconName: "chat" },
  thanks: { label: "على الرحب", iconName: "heart" },
  fallback: { label: "توضيح", iconName: "info" },
  reset: { label: "موضوع جديد", iconName: "refresh" },
};

const MESSAGE_MODIFIERS = {
  safety: "msg-safety",
  completed: "msg-completed",
  greeting: "msg-greeting",
  identity: "msg-identity",
};

function normalizeSearch(text) {
  return String(text ?? "")
    .toLowerCase()
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

function formatTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { hour: "numeric", minute: "2-digit" }).format(d);
  } catch {
    return "";
  }
}

function messageTags(meta) {
  if (!meta || typeof meta !== "object") return [];
  const tags = [];
  const kindInfo = KIND_META[meta.kind];
  if (kindInfo) {
    tags.push(
      h(
        "span",
        { class: `msg-tag ${kindInfo.cls ?? ""}`.trim() },
        icon(kindInfo.iconName),
        kindInfo.label,
      ),
    );
  }
  const step = Number(meta.step);
  if (meta.step !== null && meta.step !== undefined && Number.isFinite(step) && step >= 0) {
    tags.push(h("span", { class: "msg-tag" }, icon("compass"), `الخطوة ${step + 1}`));
  }
  if (typeof meta.lessonSlug === "string" && meta.lessonSlug) {
    const title = typeof meta.titleAr === "string" && meta.titleAr ? `افتح الدرس: ${meta.titleAr}` : "افتح الدرس المرتبط";
    tags.push(
      h(
        "a",
        {
          class: "msg-tag msg-tag-link",
          href: `/lessons/${encodeURIComponent(meta.lessonSlug)}`,
          title,
        },
        icon("book"),
        typeof meta.titleAr === "string" && meta.titleAr ? `درس: ${meta.titleAr}` : "افتح الدرس",
      ),
    );
  }
  return tags;
}

function buildMessageNode(message) {
  const meta = message.meta && typeof message.meta === "object" ? message.meta : null;
  const kind = meta?.kind;
  const modifier = MESSAGE_MODIFIERS[kind] ?? "";
  const isUser = message.role === "user";
  const classes = ["msg", isUser ? "msg-user" : "msg-assistant", modifier].filter(Boolean).join(" ");
  const tags = isUser ? [] : messageTags(meta);
  const timeText = formatTime(message.createdAt);
  return h(
    "div",
    { class: classes, dataset: { role: message.role ?? "assistant", kind: kind ?? "" } },
    h("div", { class: "msg-bubble" }, richBlocks(message.content)),
    tags.length ? h("div", { class: "msg-tags" }, tags) : null,
    timeText
      ? h(
          "time",
          { class: "msg-time", datetime: message.createdAt, title: formatDate(message.createdAt, true) },
          timeText,
        )
      : null,
  );
}

function buildTypingNode() {
  return h(
    "div",
    { class: "msg msg-assistant", "data-typing": "1" },
    h(
      "div",
      { class: "msg-bubble typing-bubble", role: "status", "aria-label": "المعلّم يكتب الآن…" },
      h("span"),
      h("span"),
      h("span"),
    ),
  );
}

export async function tutorView() {
  const [payload, overview] = await Promise.all([apiGet("/api/tutor"), fetchOverview()]);
  const subjectMap = new Map((overview.subjects ?? []).map((s) => [s.id, s]));
  const concepts = payload.concepts ?? [];
  const conceptById = new Map(concepts.map((c) => [c.id, c]));

  let state = payload.state ?? {
    conceptId: null,
    step: 0,
    tries: 0,
    completed: false,
    concept: null,
    stepCount: 0,
    canHint: false,
  };
  let busy = false;

  /* --------------------------------- Side -------------------------------- */

  const stateCard = h("section", {
    class: "tutor-side-card tutor-state-card",
    id: "tutor-state-card",
    "aria-label": "المفهوم الحالي",
    "aria-live": "polite",
  });

  const conceptList = h("div", { class: "tutor-concept-list" });
  const noMatchEl = h(
    "p",
    { class: "small muted", hidden: true, style: { padding: "0.35rem 0.2rem", "line-height": "1.8" } },
    "لا يوجد مفهوم مطابق لبحثك. جرّب كلمة أخرى أو اكتب سؤالك في المحادثة.",
  );

  const conceptEntries = concepts.map((c) => {
    const subject = subjectMap.get(c.subjectId);
    const btn = h(
      "button",
      {
        class: "concept-btn",
        type: "button",
        dataset: { conceptId: c.id },
        "aria-pressed": "false",
        title: `${c.titleAr} — ${c.titleEn}`,
        onClick: () => selectTopic(c.id),
      },
      h("span", { class: "concept-dot", "aria-hidden": "true", style: { "--subject": subject?.color ?? "var(--primary)" } }),
      h(
        "span",
        { class: "concept-text" },
        h("strong", null, c.titleAr),
        h("small", { class: "en", dir: "ltr", lang: "en", style: { "text-align": "start" } }, c.titleEn),
      ),
      h("span", { class: "concept-steps" }, `${c.stepCount ?? 0} خطوات`),
    );
    conceptList.appendChild(btn);
    return { btn, concept: c, haystack: `${normalizeSearch(c.titleAr)} ${normalizeSearch(c.titleEn)}` };
  });

  const searchInput = h("input", {
    class: "input tutor-concept-search",
    id: "tutor-concept-search",
    type: "search",
    placeholder: "ابحث عن مفهوم بالعربية أو الإنجليزية…",
    "aria-label": "ابحث في مفاهيم المعلّم",
    autocomplete: "off",
    spellcheck: "false",
  });
  searchInput.addEventListener("input", filterConcepts);

  function filterConcepts() {
    const query = normalizeSearch(searchInput.value);
    let visible = 0;
    for (const entry of conceptEntries) {
      const match = !query || entry.haystack.includes(query);
      entry.btn.hidden = !match;
      entry.btn.style.display = match ? "" : "none";
      if (match) visible += 1;
    }
    noMatchEl.hidden = visible > 0;
  }

  const side = h(
    "aside",
    { class: "tutor-side", "aria-label": "أدوات المعلّم والمفاهيم" },
    stateCard,
    h(
      "section",
      { class: "tutor-side-card", "aria-labelledby": "tutor-concepts-title" },
      h("h2", { id: "tutor-concepts-title" }, icon("library"), `المفاهيم (${concepts.length})`),
      searchInput,
      conceptList,
      noMatchEl,
    ),
    h(
      "section",
      { class: "tutor-side-card", "aria-labelledby": "tutor-limits-title" },
      h("h2", { id: "tutor-limits-title" }, icon("shield"), "حدود المعلّم"),
      h(
        "p",
        { class: "tutor-state-note", style: { "margin-top": "0" } },
        "معلّم محلي يعمل بقاعدة مفاهيم مكتوبة بعناية داخل المنصة، دون الاتصال بأي خدمة ذكاء اصطناعي توليدي أو خارجية. لا يشخّص أمراضًا ولا يوصي بأدوية؛ وعند وجود حالة طبية طارئة اتصل بالطوارئ (123) أو توجّه إلى أقرب مستشفى.",
      ),
    ),
  );

  /* --------------------------------- Chat -------------------------------- */

  const chatSubEl = h("small", null, "معلّم محلي بالقواعد — دون ذكاء اصطناعي توليدي");

  const hintToolBtn = h(
    "button",
    { class: "btn btn-soft btn-sm", type: "button", title: "أعطني تلميحًا يساعدني على التفكير", onClick: () => handleAction("hint") },
    icon("lightbulb"),
    h("span", null, "تلميح"),
  );
  const explainToolBtn = h(
    "button",
    { class: "btn btn-ghost btn-sm", type: "button", title: "اشرح الفكرة كاملة ثم عد إلى سؤال أقصر", onClick: () => handleAction("explain") },
    icon("book"),
    h("span", null, "اشرح الفكرة"),
  );
  const resetToolBtn = h(
    "button",
    { class: "btn btn-ghost btn-sm", type: "button", title: "ابدأ موضوعًا جديدًا", onClick: () => handleAction("reset") },
    icon("refresh"),
    h("span", null, "موضوع جديد"),
  );

  const chatHead = h(
    "header",
    { class: "tutor-chat-head" },
    h("span", { class: "tutor-avatar", "aria-hidden": "true" }, icon("chat")),
    h("div", { class: "tutor-chat-title" }, h("strong", null, "المعلّم السقراطي"), chatSubEl),
    h("div", { class: "tutor-tools", role: "group", "aria-label": "أدوات المحادثة" }, hintToolBtn, explainToolBtn, resetToolBtn),
  );

  const thread = h("div", { class: "tutor-thread", role: "log", "aria-live": "polite", "aria-label": "محادثة المعلّم السقراطي" });

  // Pinned introduction, shown before any saved conversation history.
  thread.appendChild(
    buildMessageNode({
      role: "assistant",
      content: payload.intro || "أهلًا بك في المعلّم السقراطي. اختر مفهومًا أو اكتب سؤالك لتبدأ.",
      meta: { kind: "greeting" },
      createdAt: null,
    }),
  );
  for (const message of payload.messages ?? []) {
    thread.appendChild(buildMessageNode(message));
  }

  const scrollEl = h(
    "div",
    { class: "tutor-chat-scroll", tabindex: "0", "aria-label": "سجل المحادثة — مرّر لقراءة الرسائل السابقة" },
    thread,
  );

  function scrollToBottom() {
    scrollEl.scrollTop = scrollEl.scrollHeight;
  }

  /* ------------------------------- Composer ------------------------------ */

  const textarea = h("textarea", {
    class: "tutor-input",
    id: "tutor-input",
    rows: "1",
    maxlength: String(MAX_LEN),
    placeholder: "اكتب سؤالك أو إجابتك هنا…",
    "aria-label": "رسالتك إلى المعلّم السقراطي",
    "aria-describedby": "tutor-char-count tutor-input-hint",
  });

  const sendBtn = h(
    "button",
    { class: "tutor-send", type: "button", "aria-label": "إرسال الرسالة", title: "إرسال (Enter)", onClick: () => sendMessage() },
    icon("send"),
  );

  const counter = h("span", { id: "tutor-char-count", class: "char-count", "aria-live": "off" }, `0 / ${MAX_LEN}`);
  const hintText = h("span", { id: "tutor-input-hint" }, "Enter للإرسال • Shift+Enter لسطر جديد");

  const quickChips = [
    { action: "hint", label: "أعطني تلميحًا", iconName: "lightbulb", title: "اطلب تلميحًا يساعدك على التفكير دون إعطاء الإجابة" },
    { action: "explain", label: "اشرح الفكرة", iconName: "book", title: "اطلب شرحًا كاملًا للمفهوم الحالي" },
    { action: "reset", label: "موضوع جديد", iconName: "refresh", title: "ابدأ موضوعًا جديدًا واختر مفهومًا آخر" },
  ].map((q) =>
    h(
      "button",
      {
        class: "chip",
        type: "button",
        title: q.title,
        dataset: { quick: q.action },
        onClick: () => handleAction(q.action),
      },
      icon(q.iconName),
      q.label,
    ),
  );

  const compose = h(
    "div",
    { class: "tutor-compose" },
    h("div", { class: "tutor-quick", role: "group", "aria-label": "طلبات سريعة" }, quickChips),
    h("div", { class: "compose-row" }, textarea, sendBtn),
    h("div", { class: "compose-meta" }, hintText, counter),
  );

  const chatCard = h(
    "section",
    { class: "tutor-chat-card", "aria-label": "محادثة المعلّم السقراطي" },
    chatHead,
    scrollEl,
    compose,
  );

  /* ------------------------------- Behaviour ----------------------------- */

  function syncCompose() {
    const length = textarea.value.length;
    const near = length >= NEAR_LIMIT;
    counter.textContent = `${length} / ${MAX_LEN}`;
    counter.classList.toggle("over", near);
    sendBtn.disabled = busy || textarea.value.trim().length === 0;
    autoGrow();
  }

  function autoGrow() {
    textarea.style.height = "auto";
    const next = Math.min(140, Math.max(46, textarea.scrollHeight || 46));
    textarea.style.height = `${next}px`;
    textarea.style.overflowY = (textarea.scrollHeight || 0) > 140 ? "auto" : "hidden";
  }

  function syncControls() {
    const toolsEnabled = !busy && Boolean(state?.canHint);
    for (const btn of [hintToolBtn, explainToolBtn, resetToolBtn, ...quickChips]) {
      btn.disabled = !toolsEnabled;
    }
    for (const entry of conceptEntries) {
      entry.btn.disabled = busy;
    }
    sendBtn.disabled = busy || textarea.value.trim().length === 0;
  }

  function renderStateCard() {
    const concept = state?.concept ?? null;
    if (!concept) {
      stateCard.replaceChildren(
        h("h2", null, icon("compass"), "المفهوم الحالي"),
        h(
          "p",
          { class: "tutor-state-empty" },
          "لم تختر مفهومًا بعد. اختر مفهومًا من القائمة أو اكتب سؤالك في المحادثة؛ سيوجّهك المعلّم بسؤال قصير بدلًا من إعطاء الإجابة جاهزة.",
        ),
        h(
          "a",
          { class: "link-arrow", href: "/curriculum", style: { "margin-top": "0.5rem" } },
          icon("book"),
          "تصفّح الدروس المرتبطة",
        ),
      );
      return;
    }
    const totalSteps = Math.max(1, Number(state.stepCount || concept.stepCount || 1));
    const stepIndex = Math.max(0, Math.min(Number(state.step) || 0, totalSteps));
    const stepNo = Math.min(totalSteps, stepIndex + 1);
    const pct = state.completed ? 100 : Math.round((stepIndex / totalSteps) * 100);
    let note;
    if (state.completed) {
      note = "أتقنت هذا المفهوم! يمكنك إعادة الشرح أو اختيار مفهوم جديد لمواصلة الرحلة.";
    } else if ((state.tries ?? 0) > 0) {
      note = "أنت تحاول بناء الإجابة بكلماتك. إن تعثرت اطلب تلميحًا، أو «اشرح الفكرة» ثم عُد إلى السؤال.";
    } else {
      note = "أجب عن سؤال المعلّم بكلماتك؛ يمكنك طلب تلميح أو شرح للفكرة في أي وقت.";
    }
    const progressBar = bar(pct, { label: `تقدّم مفهوم ${concept.titleAr}` });
    stateCard.replaceChildren(
      h("h2", null, icon("compass"), "المفهوم الحالي"),
      h("div", { class: "tutor-state-concept" }, concept.titleAr),
      h(
        "div",
        { class: "en tiny muted", dir: "ltr", lang: "en", style: { "text-align": "start", "margin-bottom": "0.35rem" } },
        concept.titleEn,
      ),
      h(
        "div",
        { class: "tutor-state-step" },
        h("span", null, state.completed ? "المفهوم مكتمل" : `الخطوة ${stepNo} من ${totalSteps}`),
        h("span", null, `المحاولات: ${state.tries ?? 0}`),
      ),
      progressBar,
      h("p", { class: "tutor-state-note" }, note),
      h(
        "a",
        { class: "link-arrow", href: `/lessons/${encodeURIComponent(concept.lessonSlug)}`, style: { "margin-top": "0.55rem" } },
        icon("book"),
        `درس: ${concept.titleAr}`,
      ),
    );
  }

  function applyState(next) {
    if (next && typeof next === "object") state = next;
    for (const entry of conceptEntries) {
      const active = entry.concept.id === state?.conceptId;
      entry.btn.classList.toggle("is-active", active);
      entry.btn.setAttribute("aria-pressed", active ? "true" : "false");
    }
    chatSubEl.textContent = state?.concept
      ? `المفهوم الحالي: ${state.concept.titleAr}`
      : "معلّم محلي بالقواعد — دون ذكاء اصطناعي توليدي";
    renderStateCard();
    syncControls();
  }

  function appendMessage(message) {
    if (!message || typeof message !== "object") return;
    thread.appendChild(buildMessageNode(message));
  }

  function showTyping() {
    const node = buildTypingNode();
    thread.appendChild(node);
    scrollToBottom();
    return node;
  }

  function hideTyping(node) {
    if (node && node.isConnected) node.remove();
  }

  async function selectTopic(conceptId) {
    if (busy) return;
    const concept = conceptById.get(conceptId);
    if (!concept) {
      toast("هذا المفهوم غير متاح الآن.", "error");
      return;
    }
    busy = true;
    syncControls();
    const typing = showTyping();
    try {
      const data = await apiPost("/api/tutor/action", { action: "topic", conceptId });
      hideTyping(typing);
      if (data?.message) appendMessage(data.message);
      applyState(data?.state);
      scrollToBottom();
    } catch (error) {
      hideTyping(typing);
      toast(error?.message || "تعذّر فتح هذا المفهوم. حاول مرة أخرى.", "error");
    } finally {
      hideTyping(typing);
      busy = false;
      syncControls();
      syncCompose();
    }
  }

  async function sendMessage() {
    if (busy) return;
    const text = textarea.value.trim();
    if (!text) {
      toast("اكتب سؤالًا أو إجابة أولًا.", "info");
      textarea.focus();
      return;
    }
    if (text.length > MAX_LEN) {
      toast(`الرسالة طويلة جدًا. اجعلها أقل من ${MAX_LEN} حرف.`, "error");
      return;
    }
    busy = true;
    syncControls();
    const typing = showTyping();
    let succeeded = false;
    try {
      const data = await apiPost("/api/tutor/message", { message: text });
      hideTyping(typing);
      const userMessage =
        data?.userMessage && typeof data.userMessage === "object"
          ? data.userMessage
          : { role: "user", content: text, meta: null, createdAt: new Date().toISOString() };
      appendMessage(userMessage);
      if (data?.message) appendMessage(data.message);
      applyState(data?.state);
      succeeded = true;
      scrollToBottom();
    } catch (error) {
      hideTyping(typing);
      toast(error?.message || "تعذّر إرسال الرسالة. حاول مرة أخرى.", "error");
    } finally {
      hideTyping(typing);
      busy = false;
      syncControls();
      if (succeeded) {
        textarea.value = "";
        syncCompose();
        scrollToBottom();
        textarea.focus({ preventScroll: true });
      } else {
        syncCompose();
      }
    }
  }

  async function performAction(action) {
    if (busy) return;
    busy = true;
    syncControls();
    const typing = showTyping();
    try {
      const data = await apiPost("/api/tutor/action", { action });
      hideTyping(typing);
      if (data?.message) appendMessage(data.message);
      applyState(data?.state);
      scrollToBottom();
    } catch (error) {
      hideTyping(typing);
      toast(error?.message || "تعذّر تنفيذ الطلب. حاول مرة أخرى.", "error");
    } finally {
      hideTyping(typing);
      busy = false;
      syncControls();
      syncCompose();
    }
  }

  async function handleAction(action) {
    if (busy) return;
    if (!state?.canHint) {
      toast("اختر مفهومًا أولًا أو اكتب سؤالك في المحادثة.", "info");
      return;
    }
    if (action === "reset") {
      const confirmed = await confirmDialog({
        title: "بدء موضوع جديد؟",
        message:
          "سيبدأ المعلّم موضوعًا جديدًا ويمكنك اختيار مفهوم آخر من القائمة. محادثتك السابقة تبقى محفوظة في السجل ويمكنك العودة إليها في أي وقت.",
        confirmLabel: "ابدأ موضوعًا جديدًا",
        cancelLabel: "إلغاء",
      });
      if (!confirmed) return;
    }
    await performAction(action);
  }

  textarea.addEventListener("input", syncCompose);
  textarea.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    sendMessage();
  });

  applyState(state);
  syncCompose();
  requestAnimationFrame(scrollToBottom);

  return h(
    "div",
    { class: "container page" },
    crumbs([
      { label: "الرئيسية", href: "/" },
      { label: "المعلّم السقراطي" },
    ]),
    pageHead({
      eyebrow: "المعلّم السقراطي",
      title: "تعلّم بالسؤال… لا بحفظ الإجابة",
      text: `معلّم محلي يعمل بقاعدة ${concepts.length} مفهومًا مكتوبة بعناية داخل المنصة: يسألك أسئلة قصيرة، يصحّح المفاهيم الشائعة، ويتدرّج من التلميح إلى الشرح عندما تحتاج. اختر مفهومًا من القائمة أو اكتب سؤالك في المحادثة.`,
      actions: h("a", { class: "btn btn-ghost", href: "/curriculum" }, icon("book"), "تصفّح الدروس"),
    }),
    h("div", { class: "tutor-shell" }, side, chatCard),
  );
}
