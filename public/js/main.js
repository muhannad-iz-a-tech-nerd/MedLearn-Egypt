import { logoMark } from "./icons.js";
import { iconSvg } from "./icons.js";
import { store } from "./store.js";
import { loadMe, guestLogin, logoutAccount } from "./api.js";
import { h, icon, toast, confirmDialog } from "./ui.js";
import { landingView } from "./views/landing.js";
import { dashboardView } from "./views/dashboard.js";
import { curriculumView } from "./views/curriculum.js";
import { subjectView } from "./views/subject.js";
import { lessonView } from "./views/lesson.js";
import { labsView } from "./views/labs.js";
import { cellLabView } from "./labs/cellLab.js";
import { bodyLabView } from "./labs/bodyLab.js";
import { microLabView } from "./labs/microLab.js";
import { quizzesView } from "./views/quizzes.js";
import { quizView } from "./views/quiz.js";
import { tutorView } from "./views/tutor.js";
import { progressView } from "./views/progress.js";
import { referencesView } from "./views/references.js";
import { aboutView } from "./views/about.js";
import { loginView, registerView } from "./views/auth.js";
import { accountView } from "./views/account.js";
import { notFoundView } from "./views/notfound.js";

const homeRoute = async (ctx) => (store.user ? dashboardView(ctx) : landingView(ctx));

const routes = [
  { path: /^\/$/, view: homeRoute, nav: "home", title: "من الخلية إلى الحياة" },
  { path: /^\/dashboard$/, view: dashboardView, auth: true, nav: "home", title: "لوحة التعلّم" },
  { path: /^\/curriculum$/, view: curriculumView, nav: "curriculum", title: "المنهج التدريجي" },
  { path: /^\/subjects\/([^/]+)$/, view: subjectView, keys: ["id"], nav: "curriculum", title: "المادة" },
  { path: /^\/lessons\/([^/]+)$/, view: lessonView, keys: ["slug"], nav: "curriculum", title: "الدرس" },
  { path: /^\/labs$/, view: labsView, nav: "labs", title: "المختبرات التفاعلية" },
  { path: /^\/labs\/cell$/, view: cellLabView, nav: "labs", title: "مختبر الخلية" },
  { path: /^\/labs\/body$/, view: bodyLabView, nav: "labs", title: "مستكشف أجهزة الجسم" },
  { path: /^\/labs\/microscope$/, view: microLabView, nav: "labs", title: "المجهر الافتراضي" },
  { path: /^\/quizzes$/, view: quizzesView, nav: "quizzes", title: "بنك الاختبارات" },
  { path: /^\/quiz\/([^/]+)$/, view: quizView, keys: ["setId"], auth: true, nav: "quizzes", title: "الاختبار" },
  { path: /^\/tutor$/, view: tutorView, auth: true, nav: "tutor", title: "المعلّم السقراطي" },
  { path: /^\/progress$/, view: progressView, auth: true, nav: "progress", title: "لوحة تقدّمي" },
  { path: /^\/references$/, view: referencesView, nav: "references", title: "المراجع العلمية" },
  { path: /^\/about$/, view: aboutView, nav: "about", title: "عن ميدليرن مصر" },
  { path: /^\/login$/, view: loginView, nav: null, title: "تسجيل الدخول", guestOnly: "/dashboard" },
  { path: /^\/register$/, view: registerView, nav: null, title: "إنشاء حساب", guestOnly: "/account" },
  { path: /^\/account$/, view: accountView, auth: true, nav: null, title: "حسابي وبياناتي" },
];

let renderToken = 0;
let currentTitle = "";
const viewEl = () => document.getElementById("view");

export function navigate(to, { replace = false } = {}) {
  let url;
  try {
    url = new URL(to, location.origin);
  } catch {
    location.href = to;
    return;
  }
  if (url.origin !== location.origin) {
    location.href = url.href;
    return;
  }
  const target = url.pathname + url.search + url.hash;
  if (replace) history.replaceState({}, "", target);
  else history.pushState({}, "", target);
  renderRoute();
}

function matchRoute(path) {
  for (const route of routes) {
    const m = route.path.exec(path);
    if (!m) continue;
    const params = {};
    (route.keys ?? []).forEach((key, i) => {
      try {
        params[key] = decodeURIComponent(m[i + 1]);
      } catch {
        params[key] = m[i + 1];
      }
    });
    return { route, params };
  }
  return null;
}

function setActiveNav(nav) {
  for (const link of document.querySelectorAll("[data-nav]")) {
    if (link.getAttribute("data-nav") === nav) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

function renderHeaderAuth() {
  const el = document.getElementById("header-auth");
  if (!el) return;
  el.replaceChildren();
  const user = store.user;
  if (user) {
    const initial = (user.displayName || "ز").trim().charAt(0);
    el.append(
      h(
        "a",
        { class: "user-chip", href: "/account", title: "حسابي وبياناتي", "aria-label": `حسابي: ${user.displayName}` },
        h("span", { class: "avatar", "aria-hidden": "true" }, initial),
        h(
          "span",
          { class: "user-meta" },
          h("strong", null, user.displayName),
          h("small", null, user.role === "student" ? "حساب طالب" : "جلسة زائر"),
        ),
      ),
    );
    if (user.role === "guest") {
      el.append(h("a", { class: "btn btn-accent btn-sm header-upgrade", href: "/register" }, "أنشئ حسابًا"));
    }
    el.append(
      h(
        "button",
        { class: "icon-btn header-logout", type: "button", "data-logout": "", "aria-label": "تسجيل الخروج", title: "تسجيل الخروج" },
        icon("logout"),
      ),
    );
  } else {
    el.append(
      h("a", { class: "btn btn-ghost btn-sm header-login", href: "/login" }, "دخول"),
      h("button", { class: "btn btn-primary btn-sm", type: "button", "data-guest-cta": "" }, "ابدأ كزائر"),
    );
  }
}

function renderError(error) {
  const view = viewEl();
  view.replaceChildren(
    h(
      "div",
      { class: "container narrow error-page" },
      h(
        "div",
        { class: "card error-card" },
        h("span", { class: "error-icon" }, icon("alert")),
        h("h1", { class: "h2" }, "حدث خطأ غير متوقع"),
        h("p", { class: "muted" }, error?.message || "تعذّر عرض هذه الصفحة. حاول تحديث الصفحة."),
        h(
          "div",
          { class: "error-actions" },
          h("button", { class: "btn btn-primary", type: "button", onClick: () => renderRoute() }, icon("refresh"), "إعادة المحاولة"),
          h("a", { class: "btn btn-ghost", href: "/" }, "العودة للرئيسية"),
        ),
      ),
    ),
  );
}

async function renderRoute() {
  const token = ++renderToken;
  const path = location.pathname.replace(/\/+$/, "") || "/";
  const query = new URLSearchParams(location.search);
  const matched = matchRoute(path);

  if (!matched) {
    document.title = "الصفحة غير موجودة • ميدليرن مصر";
    viewEl().replaceChildren(notFoundView({ query, params: {}, path, navigate, setTitle: () => {} }));
    setActiveNav(null);
    window.scrollTo(0, 0);
    return;
  }
  const { route, params } = matched;

  if (route.auth && !store.user) {
    const next = encodeURIComponent(location.pathname + location.search);
    navigate(`/login?next=${next}`, { replace: true });
    return;
  }
  if (route.guestOnly && store.isStudent) {
    navigate(route.guestOnly, { replace: true });
    return;
  }

  currentTitle = route.title;
  setActiveNav(route.nav ?? null);
  document.getElementById("route-progress")?.classList.add("is-active");
  const ctx = {
    params,
    query,
    path,
    navigate,
    setTitle: (title) => {
      currentTitle = title;
    },
  };

  try {
    const node = await route.view(ctx);
    if (token !== renderToken) return;
    const target = route.view === homeRoute ? (store.user ? "home" : "home") : route.nav;
    setActiveNav(target ?? null);
    viewEl().replaceChildren(node);
    document.title = `${currentTitle} • ميدليرن مصر`;
    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1));
      const el = document.getElementById(id);
      if (el) {
        window.scrollTo(0, 0);
        requestAnimationFrame(() => el.scrollIntoView({ behavior: "smooth", block: "start" }));
        return;
      }
    }
    window.scrollTo(0, 0);
    viewEl().focus({ preventScroll: true });
  } catch (error) {
    if (token !== renderToken) return;
    if (error?.status === 401) {
      store.setUser(null);
      const next = encodeURIComponent(location.pathname + location.search);
      if (!location.pathname.startsWith("/login")) navigate(`/login?next=${next}`, { replace: true });
      return;
    }
    console.error("Route render failed", error);
    renderError(error);
  } finally {
    if (token === renderToken) document.getElementById("route-progress")?.classList.remove("is-active");
  }
}

function installGlobalHandlers() {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest?.("a[href]");
    if (!anchor) return;
    if (anchor.target === "_blank" || anchor.hasAttribute("download") || anchor.dataset.external !== undefined) return;
    if (anchor.origin !== location.origin) return;
    const href = anchor.getAttribute("href");
    if (!href || href.startsWith("#")) return;
    event.preventDefault();
    navigate(anchor.pathname + anchor.search + anchor.hash);
  });

  window.addEventListener("popstate", () => renderRoute());

  window.addEventListener("medlearn:unauthorized", () => {
    if (!store.user) return;
    store.setUser(null);
    const next = encodeURIComponent(location.pathname + location.search);
    if (!location.pathname.startsWith("/login")) {
      toast("انتهت جلستك أو لم تعد صالحة. سجّل الدخول من جديد.", "info");
      navigate(`/login?next=${next}`, { replace: true });
    }
  });

  // One-click guest entry (available from the header and landing hero).
  document.addEventListener("click", async (event) => {
    const btn = event.target.closest?.("[data-guest-cta]");
    if (!btn) return;
    event.preventDefault();
    if (btn.dataset.busy === "1") return;
    btn.dataset.busy = "1";
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.textContent = "جارٍ الدخول…";
    try {
      const result = await guestLogin();
      toast(result.created ? "أهلًا بك في ميدليرن مصر! دخلت كزائر، وتقدّمك يُحفظ في هذه الجلسة." : "أنت بالفعل في جلسة نشطة.", "success");
      navigate("/dashboard");
    } catch (error) {
      toast(error?.message || "تعذّر بدء الجلسة التجريبية. حاول مرة أخرى.", "error");
      btn.disabled = false;
      btn.innerHTML = original;
    } finally {
      btn.dataset.busy = "0";
    }
  });

  // Logout (asks guests to confirm because their progress lives in the session cookie).
  document.addEventListener("click", async (event) => {
    const btn = event.target.closest?.("[data-logout]");
    if (!btn) return;
    event.preventDefault();
    if (store.isGuest) {
      const ok = await confirmDialog({
        title: "تسجيل الخروج من جلسة الزائر",
        message: "تقدّمك في جلسة الزائر مرتبط بهذه الجلسة. إنشاء حساب طالب يحفظه دائمًا. هل تريد تسجيل الخروج الآن؟",
        confirmLabel: "تسجيل الخروج",
        cancelLabel: "البقاء",
        tone: "danger",
      });
      if (!ok) return;
    }
    try {
      await logoutAccount();
      toast("تم تسجيل الخروج بنجاح.", "success");
      navigate("/");
    } catch (error) {
      toast(error?.message || "تعذّر تسجيل الخروج.", "error");
    }
  });
}

async function boot() {
  const brand = document.getElementById("brand-mark");
  if (brand) brand.innerHTML = logoMark(42);
  const footerBrand = document.getElementById("footer-mark");
  if (footerBrand) footerBrand.innerHTML = logoMark(36);
  for (const el of document.querySelectorAll(".bn-icon[data-icon]")) {
    el.innerHTML = iconSvg(el.dataset.icon);
  }
  renderHeaderAuth();
  store.subscribe((topic) => {
    if (topic === "auth") renderHeaderAuth();
  });
  installGlobalHandlers();
  await loadMe();
  renderHeaderAuth();
  await renderRoute();
}

boot();
