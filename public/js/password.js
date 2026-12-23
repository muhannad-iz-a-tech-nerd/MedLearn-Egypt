import { h, icon } from "./ui.js";

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

/** Live password checks mirroring the server's passwordProblem() rules. */
export function passwordChecks(value) {
  const pw = String(value ?? "");
  return {
    length: pw.length >= PASSWORD_MIN,
    mix: /\p{L}/u.test(pw) && /\d/.test(pw),
    varied: pw.length > 0 && !/^(.)\1+$/u.test(pw),
    max: pw.length > 0 && pw.length <= PASSWORD_MAX,
  };
}

export function passwordProblemClient(value) {
  const pw = String(value ?? "");
  if (pw.length < PASSWORD_MIN) return "كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.";
  if (pw.length > PASSWORD_MAX) return "كلمة المرور طويلة جدًا (الحد الأقصى 128 حرفًا).";
  if (!/\p{L}/u.test(pw) || !/\d/.test(pw)) return "استخدم حروفًا وأرقامًا معًا في كلمة المرور.";
  if (/^(.)\1+$/u.test(pw)) return "كلمة المرور بسيطة جدًا. اختر عبارة أصعب تخمينًا.";
  return null;
}

const RULES = [
  { key: "length", label: "8 أحرف على الأقل" },
  { key: "mix", label: "حرف ورقم معًا" },
  { key: "varied", label: "ليست حرفًا واحدًا مكررًا" },
  { key: "max", label: "128 حرفًا كحد أقصى" },
];

/** Builds the live password-rules row used on register and account pages. */
export function createPasswordRules(id = null) {
  const items = RULES.map((rule) => ({
    ...rule,
    node: h("span", { class: "pw-rule", dataset: { rule: rule.key } }, icon("check"), rule.label),
  }));
  const node = h(
    "div",
    { class: "password-rules", id: id ?? null, "aria-live": "polite" },
    items.map((item) => item.node),
  );
  function update(value) {
    const checks = passwordChecks(value);
    for (const item of items) item.node.classList.toggle("is-ok", Boolean(checks[item.key]));
  }
  update("");
  return { node, update };
}
