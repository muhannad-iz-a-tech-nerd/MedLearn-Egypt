import { iconSvg } from "./icons.js";

/** Tiny hyperscript helper: h("div", { class: "x", onClick: fn }, child1, child2). */
export function h(tag, props, ...children) {
  const node = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value === null || value === undefined || value === false) continue;
      if (key === "class") {
        node.className = value;
      } else if (key === "dataset") {
        for (const [dk, dv] of Object.entries(value)) {
          if (dv !== null && dv !== undefined) node.dataset[dk] = String(dv);
        }
      } else if (key === "style" && typeof value === "object") {
        for (const [sk, sv] of Object.entries(value)) {
          if (sv !== null && sv !== undefined) node.style.setProperty(sk, String(sv));
        }
      } else if (key === "html") {
        // Only used with trusted, static SVG strings authored in this project.
        node.innerHTML = value;
      } else if (key.startsWith("on") && typeof value === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (key === "value" && (tag === "input" || tag === "textarea" || tag === "select")) {
        node.value = value;
      } else if (key === "checked" || key === "selected" || key === "disabled" || key === "required" || key === "readOnly" || key === "multiple") {
        if (value) node[key] = true;
      } else if (value === true) {
        node.setAttribute(key, "");
      } else {
        node.setAttribute(key, String(value));
      }
    }
  }
  appendChildren(node, children);
  return node;
}

export function appendChildren(node, children) {
  for (const child of children) {
    if (child === null || child === undefined || child === false || child === true) continue;
    if (Array.isArray(child)) {
      appendChildren(node, child);
    } else if (child instanceof Node) {
      node.appendChild(child);
    } else {
      node.appendChild(document.createTextNode(String(child)));
    }
  }
  return node;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

/** Trusted icon span (SVG comes from the static in-repo icon map). */
export function icon(name, extraClass = "") {
  return h("span", { class: `icon ${extraClass}`.trim(), "aria-hidden": "true", html: iconSvg(name) });
}

export function richText(text) {
  const frag = document.createDocumentFragment();
  const source = String(text ?? "");
  const re = /\*\*([^*]+)\*\*/g;
  let last = 0;
  let match;
  while ((match = re.exec(source))) {
    if (match.index > last) frag.appendChild(document.createTextNode(source.slice(last, match.index)));
    const strong = document.createElement("strong");
    strong.textContent = match[1];
    frag.appendChild(strong);
    last = match.index + match[0].length;
  }
  if (last < source.length) frag.appendChild(document.createTextNode(source.slice(last)));
  return frag;
}

export function setSubjectVars(node, { color, soft }) {
  if (color) node.style.setProperty("--subject", color);
  if (soft) node.style.setProperty("--subject-soft", soft);
  return node;
}

export function subjectMedallion(subject, size = "md") {
  const node = h("span", {
    class: `subject-medallion subject-medallion-${size}`,
    style: { "--subject": subject.color ?? "#0f665e", "--subject-soft": subject.soft ?? "#dcefeb" },
    html: iconSvg(subject.icon ?? "cell"),
  });
  return node;
}

export function subjectBadge(subject, small = false) {
  return h(
    "span",
    {
      class: `subject-badge ${small ? "subject-badge-sm" : ""}`.trim(),
      style: { "--subject": subject.color ?? "#0f665e", "--subject-soft": subject.soft ?? "#dcefeb" },
    },
    h("span", { class: "subject-badge-dot", "aria-hidden": "true" }),
    subject.titleAr ?? subject.nameAr ?? "",
  );
}

export function evidenceBadge(evidence) {
  const established = evidence === "established";
  return h(
    "span",
    {
      class: `evidence-badge ${established ? "evidence-established" : "evidence-model"}`,
      title: established
        ? "معلومة مستقرة في المراجع العلمية المذكورة"
        : "نموذج أو تبسيط تعليمي يسهّل الفهم وليس صياغة حرفية من المراجع",
    },
    icon(established ? "shield" : "layers"),
    established ? "معرفة علمية راسخة" : "نموذج تبسيطي",
  );
}

export function sectionHead({ eyebrow, title, text, action, center = false, level = 2 }) {
  return h(
    "div",
    { class: `section-head ${center ? "section-head-center" : ""}`.trim() },
    h(
      "div",
      { class: "section-head-text" },
      eyebrow ? h("span", { class: "eyebrow" }, eyebrow) : null,
      h(`h${level}`, { class: level === 2 ? "h2" : "h3" }, title),
      text ? h("p", { class: "section-sub" }, text) : null,
    ),
    action ? h("div", { class: "section-head-action" }, action) : null,
  );
}

export function pageHead({ eyebrow, title, text, actions, iconName, styleVars }) {
  return h(
    "header",
    { class: "page-head", style: styleVars },
    h(
      "div",
      { class: "page-head-text" },
      eyebrow ? h("span", { class: "eyebrow" }, eyebrow) : null,
      h("h1", { class: "page-title" }, iconName ? icon(iconName, "page-title-icon") : null, title),
      text ? h("p", { class: "page-lead" }, text) : null,
    ),
    actions ? h("div", { class: "page-head-actions" }, actions) : null,
  );
}

export function emptyState({ iconName = "sparkles", title, text, action, compact = false }) {
  return h(
    "div",
    { class: `empty-state ${compact ? "empty-state-compact" : ""}`.trim() },
    h("span", { class: "empty-icon" }, icon(iconName)),
    h("h3", { class: "h4" }, title),
    text ? h("p", null, text) : null,
    action ? h("div", { class: "empty-action" }, action) : null,
  );
}

export function bar(value, { label, tone = "primary", max = 100 } = {}) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  const width = Math.max(0, Math.min(100, (safe / max) * 100));
  const node = h("div", {
    class: `bar bar-${tone}`,
    role: "progressbar",
    "aria-valuemin": "0",
    "aria-valuemax": String(max),
    "aria-valuenow": String(Math.round(safe)),
    ...(label ? { "aria-label": label } : {}),
  });
  const fill = h("span", { class: "bar-fill" });
  fill.style.setProperty("--value", `${width}%`);
  node.appendChild(fill);
  return node;
}

export function scoreTone(score) {
  if (score === null || score === undefined) return "none";
  if (score >= 80) return "good";
  if (score >= 60) return "mid";
  return "low";
}

export function scoreLabel(score) {
  if (score === null || score === undefined) return "لم يُختبر";
  if (score >= 85) return "إتقان ممتاز";
  if (score >= 70) return "جيد جدًا";
  if (score >= 50) return "أساس يحتاج تثبيتًا";
  return "يحتاج مراجعة";
}

export function scorePill(score) {
  if (score === null || score === undefined) {
    return h("span", { class: "score-pill score-pill-none" }, "لم يُختبر");
  }
  const value = Math.round(Number(score) * 10) / 10;
  return h("span", { class: `score-pill score-pill-${scoreTone(value)}` }, `${value}%`);
}

export function formatDate(iso, withTime = false) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const opts = withTime
    ? { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" }
    : { day: "numeric", month: "long", year: "numeric" };
  try {
    return new Intl.DateTimeFormat("ar-EG-u-nu-latn", opts).format(d);
  } catch {
    return d.toLocaleDateString("ar-EG");
  }
}

export function formatShortDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { day: "numeric", month: "short" }).format(d);
  } catch {
    return "";
  }
}

export function formatWeekday(dateStr) {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("ar-EG-u-nu-latn", { weekday: "short" }).format(d);
  } catch {
    return dateStr;
  }
}

export function formatMinutes(totalSeconds) {
  const mins = Math.max(0, Math.round((Number(totalSeconds) || 0) / 60));
  if (mins < 60) return `${mins} دقيقة`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} س ${m} د` : `${h} ساعة`;
}

export function pluralAr(count, one, two, few, many) {
  const n = Math.abs(Number(count) || 0);
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${n} ${few}`;
  return `${n} ${many}`;
}

export function lessonCountLabel(n) {
  if (n === 1) return "درس واحد";
  if (n === 2) return "درسان";
  if (n >= 3 && n <= 10) return `${n} دروس`;
  return `${n} درسًا`;
}

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

export function toast(message, type = "info", timeout = 4200) {
  const root = document.getElementById("toasts");
  if (!root) return;
  while (root.children.length >= 4) root.removeChild(root.firstChild);
  const iconName = type === "success" ? "check" : type === "error" ? "alert" : "info";
  const node = h(
    "div",
    { class: `toast toast-${type}`, role: type === "error" ? "alert" : "status" },
    h("span", { class: "toast-icon" }, icon(iconName)),
    h("span", { class: "toast-text" }, message),
    h("button", { class: "toast-close", type: "button", "aria-label": "إغلاق التنبيه", onClick: () => dismiss() }, icon("x")),
  );
  let timer = null;
  function dismiss() {
    if (timer) clearTimeout(timer);
    node.classList.add("is-leaving");
    setTimeout(() => node.remove(), 220);
  }
  root.appendChild(node);
  timer = setTimeout(dismiss, timeout);
  return dismiss;
}

/* ------------------------------------------------------------------ */
/* Modal dialogs with focus trap                                       */
/* ------------------------------------------------------------------ */

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function openModal({ title, body, footer, size = "md", dismissible = true, onClose }) {
  const previous = document.activeElement;
  const root = document.getElementById("modal-root") ?? document.body;
  const titleId = `modal-title-${Math.random().toString(36).slice(2, 9)}`;
  let closed = false;

  const closeBtn = dismissible
    ? h("button", { class: "icon-btn modal-close", type: "button", "aria-label": "إغلاق النافذة", onClick: () => close() }, icon("x"))
    : null;
  const bodyEl = h("div", { class: "modal-body" }, body);
  const footerEl = footer ? h("div", { class: "modal-footer" }, footer) : null;
  const dialog = h(
    "div",
    { class: `modal-card modal-${size}`, role: "dialog", "aria-modal": "true", "aria-labelledby": titleId, tabindex: "-1" },
    h("div", { class: "modal-head" }, h("h2", { class: "modal-title", id: titleId }, title), closeBtn),
    bodyEl,
    footerEl,
  );
  const overlay = h("div", { class: "modal-backdrop", onMousedown: (e) => { if (e.target === overlay && dismissible) close(); } }, dialog);

  function onKeydown(e) {
    if (e.key === "Escape" && dismissible) {
      e.preventDefault();
      close();
      return;
    }
    if (e.key === "Tab") {
      const items = [...dialog.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  function close(result) {
    if (closed) return;
    closed = true;
    document.removeEventListener("keydown", onKeydown, true);
    overlay.remove();
    document.body.classList.remove("modal-open");
    if (previous && typeof previous.focus === "function") previous.focus({ preventScroll: true });
    if (typeof onClose === "function") onClose(result);
  }

  root.appendChild(overlay);
  document.body.classList.add("modal-open");
  document.addEventListener("keydown", onKeydown, true);
  requestAnimationFrame(() => {
    const target = dialog.querySelector("[data-autofocus]") || dialog.querySelector(FOCUSABLE) || dialog;
    target.focus({ preventScroll: true });
  });
  return { close, dialog, bodyEl, footerEl };
}

/** Promise-based confirmation dialog. Optional requireText forces typing a word to enable confirming. */
export function confirmDialog({
  title,
  message,
  confirmLabel = "تأكيد",
  cancelLabel = "إلغاء",
  tone = "primary",
  requireText = null,
  requireHint = null,
}) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value, close) => {
      if (settled) return;
      settled = true;
      resolve(value);
      close();
    };
    let modal;
    const codeInput = requireText
      ? h("input", {
          class: "input",
          type: "text",
          autocomplete: "off",
          "aria-label": requireHint ?? `اكتب ${requireText} للتأكيد`,
          placeholder: requireText,
          onInput: () => {
            confirmBtn.disabled = codeInput.value.trim() !== requireText;
          },
        })
      : null;
    const cancelBtn = h("button", { class: "btn btn-ghost", type: "button", onClick: () => finish(false, modal.close) }, cancelLabel);
    const confirmBtn = h(
      "button",
      {
        class: `btn ${tone === "danger" ? "btn-danger" : "btn-primary"}`,
        type: "button",
        disabled: Boolean(requireText),
        "data-autofocus": requireText ? null : "",
        onClick: () => finish(true, modal.close),
      },
      confirmLabel,
    );
    const body = h(
      "div",
      { class: "modal-message" },
      h("p", null, message),
      requireText
        ? h(
            "div",
            { class: "field" },
            h("label", { class: "field-label", for: "confirm-code-input" }, requireHint ?? `اكتب «${requireText}» لتأكيد الحذف`),
            (codeInput.id = "confirm-code-input"),
            codeInput,
          )
        : null,
    );
    modal = openModal({
      title,
      body,
      footer: [cancelBtn, confirmBtn],
      size: "sm",
      onClose: () => {
        if (!settled) {
          settled = true;
          resolve(false);
        }
      },
    });
  });
}

/** Wraps a button while an async action is running, preventing double submits. */
export async function withBusy(button, fn) {
  if (!button || button.dataset.busy === "1") return;
  const original = [...button.childNodes];
  button.dataset.busy = "1";
  button.disabled = true;
  button.classList.add("is-busy");
  try {
    return await fn();
  } finally {
    button.dataset.busy = "0";
    button.disabled = false;
    button.classList.remove("is-busy");
    if (original.length) {
      clear(button);
      appendChildren(button, original);
    }
  }
}

export function setButtonLoading(button, loading, loadingLabel = "جارٍ التنفيذ…") {
  if (!button) return;
  if (loading) {
    if (!button.dataset.originalHtml) button.dataset.originalHtml = button.innerHTML;
    button.disabled = true;
    button.classList.add("is-busy");
    button.textContent = loadingLabel;
  } else {
    button.disabled = false;
    button.classList.remove("is-busy");
    if (button.dataset.originalHtml) {
      button.innerHTML = button.dataset.originalHtml;
      delete button.dataset.originalHtml;
    }
  }
}

/** Marks a form field as invalid and shows the message under it. */
export function setFieldError(form, name, message) {
  const field = form.elements[name];
  const errorEl = form.querySelector(`[data-error-for="${name}"]`);
  if (errorEl) {
    errorEl.textContent = message || "";
    errorEl.hidden = !message;
  }
  for (const el of form.querySelectorAll(`[name="${name}"]`)) {
    if (name === "selected") continue;
    if (message) el.setAttribute("aria-invalid", "true");
    else el.removeAttribute("aria-invalid");
  }
  if (field && message && typeof field.focus === "function") field.focus({ preventScroll: false });
}

export function clearFormErrors(form) {
  for (const el of form.querySelectorAll("[data-error-for]")) {
    el.textContent = "";
    el.hidden = true;
  }
  for (const el of form.querySelectorAll("[aria-invalid='true']")) el.removeAttribute("aria-invalid");
}

export function isSafeNext(next) {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\");
}
