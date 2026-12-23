import type { Db } from "./db.ts";
import { addDaysIso, base64UrlDecode, base64UrlEncode, nowIso, publicId, randomToken } from "./utils.ts";
import { getRow, runSql } from "./db.ts";

export const SESSION_COOKIE = "medlearn_session";
const SESSION_DAYS = 7;
const PBKDF2_ITERATIONS = 210_000;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export type UserRole = "student" | "guest";
export type Grade = "first" | "second" | "third" | "other";

export interface UserRow {
  id: number;
  public_id: string;
  username: string | null;
  display_name: string;
  password_hash: string | null;
  role: UserRole;
  grade: Grade | null;
  created_at: string;
  last_seen_at: string;
}

export interface AuthContext {
  user: UserRow;
  sessionId: number;
}

export interface PublicUser {
  id: string;
  username: string | null;
  displayName: string;
  role: UserRole;
  grade: Grade | null;
  createdAt: string;
}

export const GRADE_LABELS: Record<Grade, string> = {
  first: "الصف الأول الثانوي",
  second: "الصف الثاني الثانوي",
  third: "الصف الثالث الثانوي",
  other: "مرحلة أخرى / مهتم",
};

export function toPublicUser(user: UserRow): PublicUser {
  return {
    id: user.public_id,
    username: user.username,
    displayName: user.display_name,
    role: user.role,
    grade: user.grade,
    createdAt: user.created_at,
  };
}

export function usernameValid(username: string): boolean {
  return /^[\p{L}\p{N}_.-]{3,24}$/u.test(username);
}

export function passwordProblem(password: string): string | null {
  if (typeof password !== "string" || password.length < 8) return "كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.";
  if (password.length > 128) return "كلمة المرور طويلة جدًا (الحد الأقصى 128 حرفًا).";
  if (!/\p{L}/u.test(password) || !/\d/.test(password)) return "استخدم حروفًا وأرقامًا معًا في كلمة المرور.";
  if (/^(.)\1+$/.test(password)) return "كلمة المرور بسيطة جدًا. اختر عبارة أصعب تخمينًا.";
  return null;
}

export function displayNameProblem(name: string): string | null {
  if (name.length < 2 || name.length > 40) return "الاسم المعروض يجب أن يكون بين حرفين و40 حرفًا.";
  if (/[\u0000-\u001f<>]/.test(name)) return "الاسم المعروض يحتوي على رموز غير مسموحة.";
  return null;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const derived = await derive(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${base64UrlEncode(salt)}$${base64UrlEncode(derived)}`;
}

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  if (!stored) return false;
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2_sha256") return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 100_000 || iterations > 2_000_000) return false;
  try {
    const salt = base64UrlDecode(parts[2]);
    const expected = base64UrlDecode(parts[3]);
    const actual = await derive(password, salt, iterations);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

async function derive(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: salt as BufferSource, iterations }, key, 256);
  return new Uint8Array(bits);
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function createSession(db: Db, userId: number): Promise<{ token: string; expiresAt: string }> {
  const token = randomToken(32);
  const tokenHash = await sha256Hex(token);
  const now = nowIso();
  const expiresAt = addDaysIso(SESSION_DAYS);
  runSql(
    db,
    "INSERT INTO sessions (user_id, token_hash, created_at, expires_at, last_seen_at) VALUES (?, ?, ?, ?, ?)",
    userId,
    tokenHash,
    now,
    expiresAt,
    now,
  );
  return { token, expiresAt };
}

export function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(value);
      } catch {
        out[key] = value;
      }
    }
  }
  return out;
}

function isSecureRequest(req: Request): boolean {
  if (Deno.env.get("COOKIE_SECURE") === "1") return true;
  const proto = req.headers.get("x-forwarded-proto");
  if (proto && proto.split(",")[0].trim().toLowerCase() === "https") return true;
  try {
    return new URL(req.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function sessionCookie(req: Request, token: string): string {
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_DAYS * 86_400}`,
  ];
  if (isSecureRequest(req)) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(req: Request): string {
  const parts = [`${SESSION_COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (isSecureRequest(req)) parts.push("Secure");
  return parts.join("; ");
}

export async function authenticate(db: Db, req: Request): Promise<AuthContext | null> {
  const cookies = parseCookies(req.headers.get("cookie"));
  const token = cookies[SESSION_COOKIE];
  if (!token || token.length < 20 || token.length > 200) return null;
  const tokenHash = await sha256Hex(token);
  const row = getRow<UserRow & { session_id: number; expires_at: string; session_seen: string }>(
    db,
    `SELECT u.*, s.id AS session_id, s.expires_at, s.last_seen_at AS session_seen
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? LIMIT 1`,
    tokenHash,
  );
  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    runSql(db, "DELETE FROM sessions WHERE id = ?", row.session_id);
    return null;
  }
  const now = nowIso();
  // Throttle writes: refresh last-seen at most every 15 minutes.
  if (Date.now() - new Date(row.session_seen).getTime() > 15 * 60_000) {
    runSql(db, "UPDATE sessions SET last_seen_at = ? WHERE id = ?", now, row.session_id);
    runSql(db, "UPDATE users SET last_seen_at = ? WHERE id = ?", now, row.id);
  }
  const { session_id: sessionId, expires_at: _expires, session_seen: _seen, ...user } = row;
  return { user: user as UserRow, sessionId };
}

export interface CreateGuestInput {
  displayName?: string;
}

export function createGuestUser(db: Db, input: CreateGuestInput = {}): UserRow {
  const now = nowIso();
  const id = publicId("usr");
  const displayName = input.displayName?.trim().slice(0, 40) || "زائر مستكشف";
  runSql(
    db,
    "INSERT INTO users (public_id, username, display_name, password_hash, role, grade, created_at, last_seen_at) VALUES (?, NULL, ?, NULL, 'guest', NULL, ?, ?)",
    id,
    displayName,
    now,
    now,
  );
  const row = getRow<UserRow>(db, "SELECT * FROM users WHERE public_id = ?", id);
  if (!row) throw new Error("Could not create guest user");
  return row;
}

export function closeCurrentSessions(db: Db, userId: number) {
  runSql(db, "DELETE FROM sessions WHERE user_id = ?", userId);
}

/** Removes expired sessions and abandoned guest accounts inactive for 30 days. */
export function cleanupExpired(db: Db) {
  const now = nowIso();
  const guestCutoff = new Date(Date.now() - 30 * 86_400_000).toISOString();
  runSql(db, "DELETE FROM sessions WHERE expires_at <= ?", now);
  runSql(
    db,
    "DELETE FROM users WHERE role = 'guest' AND last_seen_at < ? AND id NOT IN (SELECT user_id FROM sessions)",
    guestCutoff,
  );
}
