import { h, icon } from "../ui.js";

export function notFoundView(ctx) {
  ctx.setTitle("الصفحة غير موجودة");
  const suggestions = [
    { href: "/curriculum", iconName: "book", label: "المنهج التدريجي" },
    { href: "/labs", iconName: "flask", label: "المختبرات التفاعلية" },
    { href: "/quizzes", iconName: "quiz", label: "بنك الاختبارات" },
    { href: "/tutor", iconName: "chat", label: "المعلّم السقراطي" },
    { href: "/references", iconName: "library", label: "المراجع العلمية" },
  ];
  return h(
    "div",
    { class: "container narrow error-page" },
    h(
      "div",
      { class: "card error-card" },
      h("span", { class: "error-icon" }, icon("compass")),
      h("span", { class: "eyebrow" }, "خطأ 404"),
      h("h1", { class: "h2" }, "الصفحة التي تبحث عنها غير موجودة"),
      h(
        "p",
        { class: "muted", style: { "max-width": "52ch", "line-height": "1.9" } },
        "قد يكون الرابط قديمًا أو مكتوبًا بشكل غير صحيح. لا تقلق — كل الدروس والمختبرات والاختبارات ما زالت في مكانها.",
      ),
      h(
        "div",
        { class: "error-actions" },
        h("a", { class: "btn btn-primary", href: "/" }, icon("home"), "العودة إلى الرئيسية"),
        h("a", { class: "btn btn-ghost", href: "/curriculum" }, icon("book"), "تصفّح المنهج"),
      ),
      h(
        "div",
        { class: "chips-row", style: { "justify-content": "center", "margin-top": "1rem" } },
        suggestions.map((item) =>
          h("a", { class: "chip", href: item.href }, icon(item.iconName), item.label),
        ),
      ),
    ),
  );
}
