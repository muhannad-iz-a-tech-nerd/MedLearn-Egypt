import {
  h,
  icon,
  pageHead,
  toast,
  confirmDialog,
  withBusy,
  setButtonLoading,
  setFieldError,
  clearFormErrors,
  formatDate,
} from "../ui.js";
import { patchProfile, deleteAccount } from "../api.js";
import { store, GRADE_OPTIONS, gradeLabel } from "../store.js";
import { createPasswordRules, passwordProblemClient } from "../password.js";
import { crumbs } from "./shared.js";

const DISPLAY_MIN = 2;
const DISPLAY_MAX = 40;

function cleanName(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

function displayProblem(name) {
  if (name.length < DISPLAY_MIN || name.length > DISPLAY_MAX) {
    return "الاسم المعروض يجب أن يكون بين حرفين و40 حرفًا.";
  }
  if (/[\u0000-\u001f<>]/.test(name)) return "الاسم المعروض يحتوي على رموز غير مسموحة.";
  return null;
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

function roleText(user) {
  return user.role === "student"
    ? `حساب طالب • ${gradeLabel(user.grade) || "الصف غير محدد"}`
    : "جلسة زائر — تقدّمك مرتبط بهذه الجلسة";
}

function settingsHead(iconName, titleId, title, text) {
  return h(
    "div",
    { class: "settings-head" },
    h("span", { class: "sh-icon" }, icon(iconName)),
    h("div", null, h("h2", { id: titleId }, title), h("p", null, text)),
  );
}

function settingsField({ id, label, control, hint = null, errorRole = "alert" }) {
  const name = control.getAttribute("name");
  if (hint) {
    const existing = control.getAttribute("aria-describedby");
    const hintId = `${id}-hint`;
    control.setAttribute("aria-describedby", [existing, hintId].filter(Boolean).join(" "));
  }
  return h(
    "div",
    { class: "field" },
    h("label", { class: "field-label", for: id }, label),
    control,
    hint ? h("p", { class: "hint", id: `${id}-hint` }, hint) : null,
    h("p", {
      class: "field-error",
      id: `${id}-error`,
      "data-error-for": name,
      role: errorRole,
      hidden: true,
    }),
  );
}

function dataListItem(text) {
  return h("li", null, icon("check"), h("span", null, text));
}

export async function accountView(ctx) {
  const isStudent = store.isStudent;
  let user = store.user;
  if (!user) return null;

  /* ------------------------------ Identity side ------------------------- */

  const avatarEl = h("span", { class: "identity-avatar", "aria-hidden": "true" }, (user.displayName || "ط").trim().charAt(0));
  const nameEl = h("h2", null, user.displayName);
  const roleEl = h("p", null, roleText(user));
  const gradeValueEl = isStudent ? h("b", null, gradeLabel(user.grade) || "غير محدد") : null;

  const metaRows = [];
  if (isStudent) {
    metaRows.push(
      h("div", { class: "meta-row" }, h("span", null, "اسم المستخدم"), h("b", { dir: "ltr" }, user.username)),
      h("div", { class: "meta-row" }, h("span", null, "الصف الدراسي"), gradeValueEl),
    );
  } else {
    metaRows.push(
      h("div", { class: "meta-row" }, h("span", null, "نوع الحساب"), h("b", null, "زائر (بدون كلمة مرور)")),
      h("div", { class: "meta-row" }, h("span", null, "الترقية"), h("b", null, h("a", { href: "/register" }, "إنشاء حساب طالب"))),
    );
  }
  metaRows.push(h("div", { class: "meta-row" }, h("span", null, "عضو منذ"), h("b", null, formatDate(user.createdAt))));

  const identityCard = h(
    "section",
    { class: "card account-identity", "aria-label": "هوية الحساب" },
    avatarEl,
    nameEl,
    roleEl,
    h("div", { class: "meta-list" }, metaRows),
  );

  const guestBanner = isStudent
    ? null
    : h(
        "div",
        { class: "guest-banner", role: "note" },
        icon("sparkles"),
        h(
          "div",
          null,
          h("strong", null, "أنت في جلسة زائر. "),
          "أنشئ حساب طالب باسم مستخدم وكلمة مرور لتحفظ تقدّمك دائمًا وتفتح تغيير كلمة المرور.",
          h(
            "div",
            null,
            h("a", { class: "btn btn-primary btn-sm", href: "/register", style: { "margin-top": "0.55rem" } }, icon("sparkles"), "أنشئ حسابًا واحفظ تقدّمك"),
          ),
        ),
      );

  /* ------------------------------ Profile card -------------------------- */

  const displayInput = h("input", {
    class: "input",
    id: "account-displayName",
    name: "displayName",
    type: "text",
    autocomplete: "name",
    maxlength: String(DISPLAY_MAX),
    placeholder: "الاسم الذي تحب أن نناديَك به",
    value: user.displayName,
    required: true,
  });

  let gradeSelect = null;
  if (isStudent) {
    gradeSelect = h(
      "select",
      { class: "select", id: "account-grade", name: "grade", required: true },
      GRADE_OPTIONS.map((option) =>
        h("option", { value: option.value, selected: option.value === user.grade }, option.label),
      ),
    );
  }

  const profileBanner = h("div", { class: "form-error-banner", role: "alert", hidden: true });
  const saveProfileBtn = h("button", { class: "btn btn-primary", type: "submit" }, icon("check"), "حفظ التغييرات");

  const profileForm = h(
    "form",
    { class: "settings-form", novalidate: true, "aria-labelledby": "profile-title" },
    profileBanner,
    settingsField({
      id: "account-displayName",
      label: "الاسم المعروض",
      control: displayInput,
      hint: "يظهر في الترحيب ولوحة التعلّم (من حرفين إلى 40 حرفًا).",
    }),
    gradeSelect
      ? settingsField({
          id: "account-grade",
          label: "الصف الدراسي",
          control: gradeSelect,
          hint: "يساعدنا على تكييف لغة الشرح مع مرحلتك.",
        })
      : h("p", { class: "hint" }, "يمكنك الآن تعديل الاسم المعروض فقط. الصف الدراسي وكلمة المرور متاحان بعد ترقية الجلسة إلى حساب طالب."),
    h("div", { class: "form-actions" }, saveProfileBtn),
  );

  function applyUserToSidebar(fresh) {
    user = fresh;
    nameEl.textContent = fresh.displayName;
    avatarEl.textContent = (fresh.displayName || "ط").trim().charAt(0);
    roleEl.textContent = roleText(fresh);
    if (gradeValueEl) gradeValueEl.textContent = gradeLabel(fresh.grade) || "غير محدد";
  }

  profileForm.addEventListener("input", (event) => {
    clearOneField(profileForm, event.target?.name);
    profileBanner.textContent = "";
    profileBanner.hidden = true;
  });
  profileForm.addEventListener("change", (event) => {
    clearOneField(profileForm, event.target?.name);
  });

  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (saveProfileBtn.dataset.busy === "1") return;
    withBusy(saveProfileBtn, async () => {
      clearFormErrors(profileForm);
      profileBanner.textContent = "";
      profileBanner.hidden = true;

      const displayName = cleanName(displayInput.value);
      const errors = [];
      const nameProblem = displayProblem(displayName);
      if (nameProblem) errors.push(["displayName", nameProblem]);
      let grade = null;
      if (gradeSelect) {
        grade = gradeSelect.value;
        if (!GRADE_OPTIONS.some((option) => option.value === grade)) {
          errors.push(["grade", "اختر الصف الدراسي."]);
        }
      }
      if (errors.length) {
        for (const [name, message] of errors) setFieldError(profileForm, name, message);
        profileForm.elements[errors[0][0]]?.focus?.();
        return;
      }

      const payload = { displayName };
      if (gradeSelect) payload.grade = grade;

      try {
        const data = await patchProfile(payload);
        if (data?.user) {
          applyUserToSidebar(data.user);
          displayInput.value = data.user.displayName;
          if (gradeSelect) gradeSelect.value = data.user.grade ?? grade;
        }
        toast("تم حفظ بياناتك الشخصية.", "success");
      } catch (error) {
        const field = error?.details?.field;
        if (field === "displayName" || field === "grade") {
          setFieldError(profileForm, field, error.message || "تحقق من صحة هذا الحقل.");
        } else {
          profileBanner.textContent = error?.message || "تعذّر حفظ التغييرات. حاول مرة أخرى.";
          profileBanner.hidden = false;
        }
      }
    });
  });

  const profileCard = h(
    "section",
    { class: "card settings-card", "aria-labelledby": "profile-title" },
    settingsHead(
      "user",
      "profile-title",
      "الملف الشخصي",
      "حدّث الاسم الذي نناديَك به وصفّك الدراسي. نطلب اسمًا معروضًا واسم مستخدم فقط — دون بريد إلكتروني أو رقم هاتف.",
    ),
    profileForm,
  );

  /* ----------------------------- Password card -------------------------- */

  let passwordCard = null;
  if (isStudent) {
    const currentInput = h("input", {
      class: "input",
      id: "account-current-password",
      name: "currentPassword",
      type: "password",
      autocomplete: "current-password",
      placeholder: "كلمة المرور الحالية",
      required: true,
    });
    const newInput = h("input", {
      class: "input",
      id: "account-new-password",
      name: "newPassword",
      type: "password",
      autocomplete: "new-password",
      placeholder: "كلمة المرور الجديدة",
      required: true,
    });
    const rules = createPasswordRules("account-password-rules");
    newInput.setAttribute("aria-describedby", "account-password-rules account-new-password-error");
    const changeBtn = h("button", { class: "btn btn-primary", type: "submit" }, icon("lock"), "تحديث كلمة المرور");

    const passwordForm = h(
      "form",
      { class: "settings-form", novalidate: true, "aria-labelledby": "password-title" },
      settingsField({
        id: "account-current-password",
        label: "كلمة المرور الحالية",
        control: currentInput,
        hint: "مطلوبة للتأكد من أنك صاحب الحساب.",
      }),
      h(
        "div",
        { class: "field" },
        h("label", { class: "field-label", for: "account-new-password" }, "كلمة المرور الجديدة"),
        newInput,
        rules.node,
        h("p", { class: "hint" }, "8 أحرف على الأقل وتجمع بين حرف ورقم. تغيير كلمة المرور يُنهي الجلسات الأخرى المفتوحة ويُبقي جلستك الحالية."),
        h("p", {
          class: "field-error",
          id: "account-new-password-error",
          "data-error-for": "newPassword",
          role: "alert",
          hidden: true,
        }),
      ),
      h("div", { class: "form-actions" }, changeBtn),
    );

    passwordForm.addEventListener("input", (event) => {
      if (event.target === newInput) rules.update(newInput.value);
      clearOneField(passwordForm, event.target?.name);
    });

    passwordForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (changeBtn.dataset.busy === "1") return;
      withBusy(changeBtn, async () => {
        clearFormErrors(passwordForm);
        const currentPassword = currentInput.value;
        const newPassword = newInput.value;
        const errors = [];
        if (!currentPassword) errors.push(["currentPassword", "أدخل كلمة المرور الحالية."]);
        const pwProblem = passwordProblemClient(newPassword);
        if (pwProblem) errors.push(["newPassword", newPassword ? pwProblem : "أدخل كلمة مرور جديدة."]);
        else if (newPassword === currentPassword) errors.push(["newPassword", "اختر كلمة مرور جديدة مختلفة عن الحالية."]);
        if (errors.length) {
          for (const [name, message] of errors) setFieldError(passwordForm, name, message);
          passwordForm.elements[errors[0][0]]?.focus?.();
          return;
        }
        try {
          const data = await patchProfile({ currentPassword, newPassword });
          currentInput.value = "";
          newInput.value = "";
          rules.update("");
          if (data?.user) applyUserToSidebar(data.user);
          toast(
            data?.passwordChanged
              ? "تم تغيير كلمة المرور، وتم تسجيل الخروج من الجلسات الأخرى مع إبقاء جلستك الحالية."
              : "تم تحديث كلمة المرور.",
            "success",
          );
        } catch (error) {
          const field = error?.details?.field;
          if (field === "currentPassword" || field === "newPassword") {
            setFieldError(passwordForm, field, error.message || "تحقق من كلمة المرور.");
          } else {
            toast(error?.message || "تعذّر تغيير كلمة المرور. حاول مرة أخرى.", "error");
          }
        }
      });
    });

    passwordCard = h(
      "section",
      { class: "card settings-card", "aria-labelledby": "password-title" },
      settingsHead(
        "lock",
        "password-title",
        "كلمة المرور والأمان",
        "كلمات المرور تُخزَّن كبصمة PBKDF2-SHA256 مع ملح عشوائي، ولا يمكن لأي أحد قراءتها كنص صريح. عند تغييرها نُبقي جلستك الحالية ونُنهي الجلسات الأخرى.",
      ),
      passwordForm,
    );
  }

  /* ------------------------------- Export card -------------------------- */

  const exportCard = h(
    "section",
    { class: "card settings-card", "aria-labelledby": "export-title" },
    settingsHead(
      "download",
      "export-title",
      "تصدير بياناتك",
      "احصل على نسخة كاملة من بياناتك المخزنة في ميدليرن مصر بصيغة JSON قابلة للقراءة، في أي وقت وبدون انتظار.",
    ),
    h(
      "div",
      { class: "data-actions" },
      h(
        "a",
        { class: "btn btn-ghost", href: "/api/me/export", download: "medlearn-egypt-data-export.json" },
        icon("download"),
        "تنزيل نسخة JSON",
      ),
    ),
    h(
      "ul",
      { class: "data-list" },
      dataListItem("بيانات الحساب الأساسية: الاسم المعروض واسم المستخدم والصف وتاريخ الإنشاء."),
      dataListItem("تقدّمك في الدروس: الحالة، تاريخ الإكمال، وآخر زيارة."),
      dataListItem("محاولات الاختبارات وكل إجابة اخترتها ونتيجتها."),
      dataListItem("محادثات المعلّم السقراطي وحالة المفهوم الحالي."),
      dataListItem("عدد أحداث النشاط التعليمي المسجّلة في حسابك."),
    ),
    h(
      "p",
      { class: "hint", style: { "margin-top": "0.65rem" } },
      "لا تتضمن النسخة كلمة المرور المشفّرة ولا رموز الجلسات. يُسجَّل حدث «تصدير البيانات» في سجل النشاط.",
    ),
  );

  /* ------------------------------- Danger zone -------------------------- */

  let deleting = false;
  const deleteBtn = h("button", { class: "btn btn-danger", type: "button" }, icon("trash"), "حذف الحساب نهائيًا");
  deleteBtn.addEventListener("click", async () => {
    if (deleting) return;
    const confirmed = await confirmDialog({
      title: "حذف الحساب نهائيًا",
      message: isStudent
        ? "سيُحذف حساب الطالب وكل تقدّمك ومحاولاتك ومحادثاتك مع المعلّم السقراطي نهائيًا، ولا يمكن التراجع عن ذلك. إن كنت تريد الاحتفاظ بنسخة فصدّر بياناتك أولًا."
        : "سيُحذف تقدّمك في جلسة الزائر نهائيًا مع المحاولات والمحادثات المرتبطة بها، ولا يمكن التراجع. إن أردت الاحتفاظ بتقدّمك فأنشئ حساب طالب أولًا.",
      confirmLabel: "حذف نهائي",
      cancelLabel: "إلغاء",
      tone: "danger",
      requireText: "DELETE",
      requireHint: "اكتب DELETE (بالحروف الإنجليزية الكبيرة) لتأكيد الحذف",
    });
    if (!confirmed) return;
    deleting = true;
    setButtonLoading(deleteBtn, true, "جارٍ حذف الحساب…");
    try {
      await deleteAccount();
      toast("تم حذف الحساب وبياناتك نهائيًا. نتمنى رؤيتك مجددًا!", "success");
      ctx.navigate("/", { replace: true });
    } catch (error) {
      setButtonLoading(deleteBtn, false);
      deleting = false;
      toast(error?.message || "تعذّر حذف الحساب. حاول مرة أخرى.", "error");
    }
  });

  const dangerCard = h(
    "section",
    { class: "card settings-card danger-zone", "aria-labelledby": "danger-title" },
    settingsHead(
      "alert",
      "danger-title",
      "منطقة الخطر",
      "أنت تملك بياناتك. الحذف هنا نهائي ولا يمكن التراجع عنه، ويشمل كل ما يخصّ حسابك.",
    ),
    h(
      "div",
      { class: "danger-actions" },
      h(
        "p",
        null,
        isStudent
          ? "سيُحذف حساب الطالب وبيانات الدخول وتقدّم الدروس والاختبارات ومحادثات المعلّم السقراطي وسجل النشاط نهائيًا."
          : "سيُحذف تقدّمك في جلسة الزائر وكل محاولاتك ومحادثاتك المرتبطة بها نهائيًا.",
      ),
      deleteBtn,
    ),
  );

  /* --------------------------------- Page ------------------------------- */

  return h(
    "div",
    { class: "container page" },
    crumbs([
      { label: "الرئيسية", href: "/" },
      { label: "حسابي وبياناتي" },
    ]),
    pageHead({
      eyebrow: "الحساب والخصوصية",
      title: "حسابي وبياناتي",
      text: "تحكّم كامل في بياناتك: عدّل اسمك المعروض وصفّك، غيّر كلمة المرور، صدّر نسخة من بياناتك، أو احذف حسابك نهائيًا. لا نطلب بريدًا إلكترونيًا ولا رقم هاتف.",
    }),
    h(
      "div",
      { class: "account-layout" },
      h("aside", { class: "account-side" }, identityCard, guestBanner),
      h("div", { class: "account-main" }, profileCard, passwordCard, exportCard, dangerCard),
    ),
  );
}
