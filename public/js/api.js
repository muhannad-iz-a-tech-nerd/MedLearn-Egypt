import { store } from "./store.js";

export class ApiRequestError extends Error {
  constructor(message, { status = 0, code = "error", details } = {}) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const MUTATING = new Set(["POST", "PATCH", "PUT", "DELETE"]);

/**
 * Single fetch wrapper. Mutations always carry the custom client header required by the API's
 * CSRF defences and JSON content type; cookies are sent same-origin only.
 */
export async function api(path, { method = "GET", body, signal } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (MUTATING.has(method)) headers["X-MedLearn-Client"] = "web";
  let res;
  try {
    res = await fetch(path, {
      method,
      headers,
      credentials: "same-origin",
      cache: "no-store",
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new ApiRequestError("تعذّر الوصول إلى الخادم. تحقق من اتصالك ثم أعد المحاولة.", {
      status: 0,
      code: "network_error",
    });
  }
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const info = data?.error ?? {};
    const err = new ApiRequestError(info.message || "حدث خطأ غير متوقع. حاول مرة أخرى.", {
      status: res.status,
      code: info.code || "error",
      details: info.details,
    });
    if (res.status === 401 && !path.startsWith("/api/auth/")) {
      window.dispatchEvent(new CustomEvent("medlearn:unauthorized"));
    }
    throw err;
  }
  return data;
}

export const apiGet = (path, options = {}) => api(path, { ...options, method: "GET" });
export const apiPost = (path, body = {}, options = {}) => api(path, { ...options, method: "POST", body });
export const apiPatch = (path, body = {}, options = {}) => api(path, { ...options, method: "PATCH", body });
export const apiDelete = (path, body = {}, options = {}) => api(path, { ...options, method: "DELETE", body });

export async function loadMe() {
  try {
    const data = await apiGet("/api/auth/me");
    store.user = data.user ?? null;
  } catch (error) {
    store.user = null;
    if (error?.code !== "network_error") console.warn("auth/me failed", error);
  } finally {
    store.authChecked = true;
    store.emit("auth");
  }
  return store.user;
}

export async function guestLogin(displayName) {
  const payload = displayName ? { displayName } : {};
  const data = await apiPost("/api/auth/guest", payload);
  store.setUser(data.user);
  return data;
}

export async function registerAccount(payload) {
  const data = await apiPost("/api/auth/register", payload);
  store.setUser(data.user);
  return data;
}

export async function loginAccount(payload) {
  const data = await apiPost("/api/auth/login", payload);
  store.setUser(data.user);
  return data;
}

export async function logoutAccount() {
  try {
    await apiPost("/api/auth/logout", {});
  } finally {
    store.setUser(null);
  }
}

export async function patchProfile(payload) {
  const data = await apiPatch("/api/me", payload);
  if (data?.user) store.setUser(data.user);
  return data;
}

export async function deleteAccount() {
  const data = await apiDelete("/api/me", { confirm: true });
  store.setUser(null);
  return data;
}

export async function ensureReferences() {
  if (!store.references) {
    const data = await apiGet("/api/references");
    store.references = data.references ?? [];
  }
  return store.references;
}

export async function fetchAnalytics(signal) {
  return apiGet("/api/analytics", { signal });
}

export async function fetchOverview() {
  if (!store.overview) {
    store.overview = await apiGet("/api/overview");
  }
  return store.overview;
}
