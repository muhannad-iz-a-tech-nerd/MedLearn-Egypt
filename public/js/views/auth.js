import {
  h,
  icon,
  toast,
  withBusy,
  setFieldError,
  clearFormErrors,
  isSafeNext,
} from "../ui.js";
import { loginAccount, registerAccount } from "../api.js";
import { store, GRADE_OPTIONS } from "../store.js";
import { createPasswordRules, passwordProblemClient } from "../password.js";

const USERNAME_RE = /^[\p{L}\p{N}_.-]{3,24}$/u;

function safeNextFrom(ctx) {
  const raw = ctx?.query?.get?.("next") ?? "";
  return isSafeNext(raw) ? raw : "";
}

function withNext(path, next) {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}

function cleanDisplayName(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function displayNameProblem(value) {
  const name = cleanDisplayName(value);
  if (name.length < 2 || name.length > 40) return "الاسم المعروض يجب أن يكون بين حرفين و40 حرفًا.";
  if (/[\u0000-\u001f<>]/.test(name)) return "الاسم المعروض يحتوي على رموز غير مسموحة.";
  return null;
}

function showBanner(banner, message) {
  banner.textContent = message || "";
  banner.hidden = !message;
}

function clearOneField(form, name) {
  if (!name) return;
  const errorEl = form.querySelector(`[data-error-for="${name}"]`);
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
  for (const el of form.querySelectorAll(`[name="${name}"]`)) el.removeAttribute("aria-invalid");
}

function applyServerError(error, form, banner, fieldNames) {
  const field = error?.details?.field;
  if (field && fieldNames.includes(field)) {
    showBanner(banner, "");
    setFieldError(form, field, error.message || "تحقق من صحة هذا الحقل.");
    return;
  }
  showBanner(banner, error?.message || "تعذّر إكمال الطلب. حاول مرة أخرى.");
}

function fieldBlock({ id, label, control, hint = null, errorId, describedBy = null }) {
  const described = [describedBy, errorId].filter(Boolean).join(" ");
  if (described) control.setAttribute("aria-describedby", described);
  return h(
    "div",
    { class: "field" },
    h("label", { class: "field-label", for: id }, label),
    control,
    hint ? h("p", { class: "hint", id: `${id}-hint` }, hint) : null,
    h("p", {
      class: "field-error",
      id: errorId,
      "data-error-for": control.getAttribute("name"),
      role: "alert",
      hidden: true,
    }),
  );
}

function checkItem(text) {
  return h("li", null, icon("check"), h("span", null, text));
}

function authSide(mode) {
  const isRegister = mode === "register";
  return h(
    "aside",
    { class: "auth-side", "aria-label": "مزايا ميدليرن مصر" },
    h("span", { class: "eyebrow" }, "ميدليرن مصر | MedLearn Egypt"),
    h(
      "h2",
      null,
      isRegister ? "ابنِ أساسك العلمي… خطوة بخطوة" : "تعلّم الأحياء بالفهم لا بالحفظ",
    ),
    h(
      "p",
      null,
      isRegister
        ? "حساب الطالب يحفظ تقدّمك ومحاولاتك ومحادثات المعلّم السقراطي، لتكمل من أي جهاز ومن حيث توقفت."
        : "منصة عربية أصلية لطلاب المرحلة الثانوية: دروس متدرجة، مختبرات تفاعلية، اختبارات بتفسير فوري، ومعلّم سقراطي يسألك لتصل إلى الفكرة بنفسك.",
    ),
    h(
      "ul",
      { class: "check-list" },
      checkItem([h("strong", null, "19 درسًا أصلية "), "في 6 مواد و4 مراحل مترابطة."]),
      checkItem([h("strong", null, "3 مختبرات تفاعلية "), "و20 اختبارًا تضم 65 سؤالًا بتفسير فوري."]),
      checkItem([h("strong", null, "تحليلات إتقان شفافة "), "تُظهر لك أين تقف وما خطوتك التالية."]),
      checkItem([h("strong", null, "تحكّم كامل في بياناتك "), "تصدير نسخة منها أو حذف الحساب في أي وقت."]),
    ),
    h(
      "p",
      { class: "auth-side-note" },
      "كلمات المرور تُخزَّن كبصمة PBKDF2-SHA256 ولا تُحفظ كنص صريح. لا نطلب بريدًا إلكترونيًا ولا رقم هاتف، وجلسة الزائر التجريبية تُحذف تلقائيًا بعد 30 يوم خمول.",
    ),
  );
}

function tabs(active, loginHref, registerHref) {
  return h(
    "nav",
    { class: "tabs", "aria-label": "التنقل بين تسجيل الدخول وإنشاء الحساب" },
    h(
      "a",
      {
        class: `tab-btn${active === "login" ? " is-active" : ""}`,
        href: loginHref,
        "aria-current": active === "login" ? "page" : null,
      },
      "تسجيل الدخول",
    ),
    h(
      "a",
      {
        class: `tab-btn${active === "register" ? " is-active" : ""}`,
        href: registerHref,
        "aria-current": active === "register" ? "page" : null,
      },
      store.isGuest ? "ترقية حساب الزائر" : "إنشاء حساب",
    ),
  );
}

export async function loginView(ctx) {
  const next = safeNextFrom(ctx);
  const target = next || "/dashboard";
  const loginHref = withNext("/login", next);
  const registerHref = withNext("/register", next);

  const usernameInput = h("input", {
    class: "input",
    id: "login-username",
    name: "username",
    type: "text",
    autocomplete: "username",
    autocapitalize: "none",
    spellcheck: "false",
    placeholder: "اسم المستخدم",
    required: true,
  });
  const passwordInput = h("input", {
    class: "input",
    id: "login-password",
    name: "password",
    type: "password",
    autocomplete: "current-password",
    placeholder: "كلمة المرور",
    required: true,
  });
  const banner = h("div", { class: "form-error-banner", role: "alert", hidden: true });
  const submitBtn = h("button", { class: "btn btn-primary btn-lg", type: "submit" }, icon("login"), "تسجيل الدخول");

  const form = h(
    "form",
    { class: "form", novalidate: true, "aria-labelledby": "login-title" },
    banner,
    fieldBlock({
      id: "login-username",
      label: "اسم المستخدم",
      control: usernameInput,
      errorId: "login-username-error",
    }),
    fieldBlock({
      id: "login-password",
      label: "كلمة المرور",
      control: passwordInput,
      errorId: "login-password-error",
    }),
    h("div", { class: "form-actions" }, submitBtn),
  );

  form.addEventListener("input", (event) => {
    clearOneField(form, event.target?.name);
    showBanner(banner, "");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!submitBtn || submitBtn.dataset.busy === "1") return;
    withBusy(submitBtn, async () => {
      clearFormErrors(form);
      showBanner(banner, "");
      const username = usernameInput.value.trim();
      const password = passwordInput.value;
      const errors = [];
      if (!username) errors.push(["username", "أدخل اسم المستخدم."]);
      if (!password) errors.push(["password", "أدخل كلمة المرور."]);
      if (errors.length) {
        for (const [name, message] of errors) setFieldError(form, name, message);
        form.elements[errors[0][0]]?.focus?.();
        return;
      }
      try {
        const data = await loginAccount({ username, password });
        toast(`أهلًا بعودتك، ${data.user?.displayName || "طالبنا"}!`, "success");
        ctx.navigate(target, { replace: true });
      } catch (error) {
        if (error?.status === 401) {
          showBanner(banner, error.message || "اسم المستخدم أو كلمة المرور غير صحيحة.");
        } else {
          applyServerError(error, form, banner, ["username", "password"]);
        }
      }
    });
  });

  return h(
    "div",
    { class: "container page auth-page" },
    h(
      "div",
      { class: "auth-wrap" },
      h(
        "section",
        { class: "card auth-card", "aria-labelledby": "login-title" },
        h("a", { class: "btn btn-link auth-backhome", href: "/" }, icon("arrowRight"), "العودة إلى الرئيسية"),
        tabs("login", loginHref, registerHref),
        h(
          "div",
          { class: "auth-card-head" },
          h("h1", { id: "login-title" }, "أهلًا بعودتك"),
          h(
            "p",
            null,
            "سجّل الدخول لمتابعة تقدّمك من حيث توقفت. اسم المستخدم وكلمة المرور فقط، دون بريد إلكتروني أو رقم هاتف.",
          ),
        ),
        form,
        h("div", { class: "auth-divider" }, "أو"),
        h(
          "button",
          { class: "btn btn-ghost", type: "button", "data-guest-cta": "", style: { width: "100%" } },
          icon("sparkles"),
          "جرّب كزائر بنقرة واحدة دون تسجيل",
        ),
        h(
          "p",
          { class: "auth-alt" },
          "جديد على ميدليرن؟ ",
          h("a", { href: registerHref }, "أنشئ حساب طالب"),
        ),
      ),
      authSide("login"),
    ),
  );
}

export async function registerView(ctx) {
  const next = safeNextFrom(ctx);
  const target = next || "/dashboard";
  const loginHref = withNext("/login", next);
  const registerHref = withNext("/register", next);
  const isGuest = store.isGuest;

  const usernameInput = h("input", {
    class: "input",
    id: "register-username",
    name: "username",
    type: "text",
    autocomplete: "username",
    autocapitalize: "none",
    spellcheck: "false",
    placeholder: "مثال: ahmed_2010",
    required: true,
  });
  const displayInput = h("input", {
    class: "input",
    id: "register-displayName",
    name: "displayName",
    type: "text",
    autocomplete: "name",
    placeholder: "الاسم الذي تحب أن نناديَك به",
    maxlength: "40",
    required: true,
  });
  const gradeSelect = h(
    "select",
    { class: "select", id: "register-grade", name: "grade", required: true },
    h("option", { value: "", disabled: true, selected: true }, "اختر الصف الدراسي"),
    GRADE_OPTIONS.map((option) => h("option", { value: option.value }, option.label)),
  );
  const passwordInput = h("input", {
    class: "input",
    id: "register-password",
    name: "password",
    type: "password",
    autocomplete: "new-password",
    placeholder: "كلمة مرور قوية",
    required: true,
  });
  const rules = createPasswordRules("register-password-rules");
  const banner = h("div", { class: "form-error-banner", role: "alert", hidden: true });
  const submitBtn = h(
    "button",
    { class: "btn btn-primary btn-lg", type: "submit" },
    icon(isGuest ? "sparkles" : "user"),
    isGuest ? "ترقية الحساب والحفاظ على تقدّمي" : "إنشاء حساب الطالب",
  );

  const form = h(
    "form",
    { class: "form", novalidate: true, "aria-labelledby": "register-title" },
    banner,
    fieldBlock({
      id: "register-username",
      label: "اسم المستخدم",
      control: usernameInput,
      hint: "من 3 إلى 24 حرفًا: حروف أو أرقام أو _ . - بدون مسافات.",
      errorId: "register-username-error",
      describedBy: "register-username-hint",
    }),
    fieldBlock({
      id: "register-displayName",
      label: "الاسم المعروض",
      control: displayInput,
      hint: "الاسم الذي سيظهر في لوحة التعلّم (من حرفين إلى 40 حرفًا).",
      errorId: "register-displayName-error",
      describedBy: "register-displayName-hint",
    }),
    fieldBlock({
      id: "register-grade",
      label: "الصف الدراسي",
      control: gradeSelect,
      errorId: "register-grade-error",
    }),
    h(
      "div",
      { class: "field" },
      h("label", { class: "field-label", for: "register-password" }, "كلمة المرور"),
      passwordInput,
      rules.node,
      h("p", {
        class: "field-error",
        id: "register-password-error",
        "data-error-for": "password",
        role: "alert",
        hidden: true,
      }),
    ),
    h("div", { class: "form-actions" }, submitBtn),
  );
  passwordInput.setAttribute("aria-describedby", "register-password-rules register-password-error");

  form.addEventListener("input", (event) => {
    if (event.target === passwordInput) rules.update(passwordInput.value);
    clearOneField(form, event.target?.name);
    showBanner(banner, "");
  });
  form.addEventListener("change", (event) => {
    clearOneField(form, event.target?.name);
    showBanner(banner, "");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!submitBtn || submitBtn.dataset.busy === "1") return;
    withBusy(submitBtn, async () => {
      clearFormErrors(form);
      showBanner(banner, "");
      const username = usernameInput.value.trim();
      const displayName = cleanDisplayName(displayInput.value);
      const grade = gradeSelect.value;
      const password = passwordInput.value;
      const errors = [];
      if (!USERNAME_RE.test(username)) {
        errors.push([
          "username",
          "اسم المستخدم يجب أن يكون من 3 إلى 24 حرفًا (حروف أو أرقام أو _ . -) دون مسافات.",
        ]);
      }
      const nameProblem = displayNameProblem(displayName);
      if (nameProblem) errors.push(["displayName", nameProblem]);
      if (!GRADE_OPTIONS.some((option) => option.value === grade)) {
        errors.push(["grade", "اختر الصف الدراسي."]);
      }
      const pwProblem = passwordProblemClient(password);
      if (pwProblem) errors.push(["password", pwProblem]);
      if (errors.length) {
        for (const [name, message] of errors) setFieldError(form, name, message);
        form.elements[errors[0][0]]?.focus?.();
        return;
      }
      try {
        const data = await registerAccount({ username, displayName, grade, password });
        toast(
          data.upgraded
            ? "تمت ترقية جلسة الزائر إلى حساب طالب مع الاحتفاظ بكل تقدّمك!"
            : "تم إنشاء حساب الطالب بنجاح. أهلًا بك في ميدليرن مصر!",
          "success",
        );
        ctx.navigate(target, { replace: true });
      } catch (error) {
        applyServerError(error, form, banner, ["username", "displayName", "grade", "password"]);
      }
    });
  });

  return h(
    "div",
    { class: "container page auth-page" },
    h(
      "div",
      { class: "auth-wrap" },
      h(
        "section",
        { class: "card auth-card", "aria-labelledby": "register-title" },
        h("a", { class: "btn btn-link auth-backhome", href: "/" }, icon("arrowRight"), "العودة إلى الرئيسية"),
        tabs("register", loginHref, registerHref),
        isGuest
          ? h(
              "div",
              { class: "guest-banner", role: "note" },
              icon("sparkles"),
              h(
                "span",
                null,
                h("strong", null, "أنت الآن في جلسة زائر: "),
                "إنشاء الحساب هنا سيرقّي جلستك الحالية إلى حساب طالب ويحتفظ بكل تقدّمك ومحاولاتك ومحادثات المعلّم السقراطي.",
              ),
            )
          : null,
        h(
          "div",
          { class: "auth-card-head" },
          h("h1", { id: "register-title" }, isGuest ? "ارتقِ بجلستك إلى حساب طالب" : "أنشئ حساب الطالب"),
          h(
            "p",
            null,
            isGuest
              ? "اختر اسم مستخدم وكلمة مرور فقط؛ لا نطلب بريدًا إلكترونيًا ولا رقم هاتف. بعد الترقية يستمر تقدّمك كما هو."
              : "ابدأ رحلتك في ميدليرن مصر واحفظ تقدّمك واختباراتك ومحادثات المعلّم السقراطي. لا نطلب بريدًا إلكترونيًا ولا رقم هاتف.",
          ),
        ),
        form,
        h(
          "p",
          { class: "auth-alt" },
          "لديك حساب بالفعل؟ ",
          h("a", { href: loginHref }, "سجّل الدخول"),
        ),
      ),
      authSide("register"),
    ),
  );
}
