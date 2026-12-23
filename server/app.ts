import { extname, join, resolve, sep } from "node:path";
import { openDatabase, type Db } from "./db.ts";
import { allRows, getRow, logActivity, runSql } from "./db.ts";
import {
  ApiError,
  RateLimiter,
  clampString,
  clientIpFrom,
  json,
  normalizeArabic,
  nowIso,
  publicId,
  readJson,
} from "./utils.ts";
import {
  authenticate,
  clearSessionCookie,
  cleanupExpired,
  createGuestUser,
  createSession,
  hashPassword,
  parseCookies,
  passwordProblem,
  displayNameProblem,
  SESSION_COOKIE,
  sessionCookie,
  sha256Hex,
  toPublicUser,
  usernameValid,
  verifyPassword,
  GRADE_LABELS,
  type AuthContext,
  type Grade,
  type UserRow,
} from "./auth.ts";
import {
  getAllQuizMeta,
  getCurriculum,
  getLesson,
  getLessonDetail,
  getNeighbors,
  getQuizSet,
  getSanitizedQuestions,
  REFERENCES,
  validateContent,
  type QuizSet,
} from "./content/index.ts";
import {
  buildAnalytics,
  buildAttemptView,
  buildOverview,
  getUserLessonStats,
  getUserProgressMap,
  toPublicAttempt,
  type AnswerRow,
  type AttemptRow,
} from "./analytics.ts";
import {
  describeTutorState,
  getTutorPayload,
  handleTutorAction as engineTutorAction,
  handleTutorMessage as engineTutorMessage,
  type TutorReply,
} from "./tutor/engine.ts";

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

const GRADES: Grade[] = ["first", "second", "third", "other"];
const MAX_MESSAGE_LENGTH = 1200;

// A syntactically valid PBKDF2 record used to equalise timing when a username does not exist.
const DUMMY_HASH =
  "pbkdf2_sha256$210000$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

export interface AppOptions {
  db?: Db;
  dbPath?: string;
  publicDir?: string;
}

export interface MedLearnApp {
  fetch: (req: Request, info?: { remoteAddr?: { hostname?: string } }) => Promise<Response>;
  db: Db;
  close: () => void;
}

interface AttemptWithSet {
  attempt: AttemptRow;
  set: QuizSet;
}

function sanitizeName(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function hasControlOrAngle(value: string): boolean {
  return /[\u0000-\u001f<>]/.test(value);
}

function limit(limiter: RateLimiter, key: string, max: number, windowMs: number, message: string) {
  if (!limiter.allow(key, max, windowMs)) {
    throw new ApiError(429, message, "rate_limited");
  }
}

function idParam(raw: string): number {
  if (!/^\d{1,12}$/.test(raw)) throw new ApiError(404, "العنصر المطلوب غير موجود.", "not_found");
  return Number(raw);
}

function decodeSegment(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    throw new ApiError(400, "الرابط غير صالح.", "invalid_path");
  }
}

function parseGrade(value: unknown, allowNull: true): Grade | null;
function parseGrade(value: unknown, allowNull?: false): Grade;
function parseGrade(value: unknown, allowNull: boolean = false): Grade | null {
  if (value === null || value === undefined || value === "") {
    if (allowNull) return null;
    throw new ApiError(400, "اختر الصف الدراسي.", "validation_error", { field: "grade" });
  }
  if (typeof value !== "string" || !GRADES.includes(value as Grade)) {
    throw new ApiError(400, "الصف الدراسي غير صالح.", "validation_error", { field: "grade" });
  }
  return value as Grade;
}

function assertMutationAllowed(req: Request) {
  // A custom header cannot be attached by cross-site HTML forms, and any cross-origin fetch with it
  // would require a preflight that this server never approves (no CORS headers).
  if (req.headers.get("x-medlearn-client") !== "web") {
    throw new ApiError(403, "طلب غير مصرح به.", "csrf_header_missing");
  }
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    throw new ApiError(403, "طلب من مصدر مختلف غير مسموح.", "cross_site_request");
  }
  if (!site) {
    const origin = req.headers.get("origin");
    if (origin && origin !== "null") {
      let originHost = "";
      try {
        originHost = new URL(origin).host;
      } catch {
        throw new ApiError(403, "مصدر الطلب غير صالح.", "origin_invalid");
      }
      const allowed = new Set(
        [req.headers.get("host"), req.headers.get("x-forwarded-host")].filter((h): h is string => Boolean(h)),
      );
      const forwardedHosts = (req.headers.get("x-forwarded-host") ?? "").split(",").map((h) => h.trim()).filter(Boolean);
      for (const h of forwardedHosts) allowed.add(h);
      if (!allowed.has(originHost)) {
        throw new ApiError(403, "مصدر الطلب غير مطابق.", "origin_mismatch");
      }
    }
  }
}

async function readBody(req: Request): Promise<Record<string, unknown>> {
  const ct = req.headers.get("content-type");
  const len = req.headers.get("content-length");
  if (!ct && (!len || len === "0")) return {};
  return readJson(req);
}

async function optionalAuth(db: Db, req: Request): Promise<AuthContext | null> {
  return authenticate(db, req);
}

async function requireAuth(db: Db, req: Request): Promise<AuthContext> {
  const auth = await authenticate(db, req);
  if (!auth) {
    throw new ApiError(401, "سجّل الدخول أولًا للمتابعة.", "auth_required");
  }
  return auth;
}

function jsonWithMeta(data: unknown, status: number, headers: Record<string, string> = {}): Response {
  return json(data, { status, headers });
}

function wrapTutorReply(reply: TutorReply) {
  return { ...reply, state: describeTutorState(reply.state) };
}

export function createApp(options: AppOptions = {}): MedLearnApp {
  const db = options.db ?? openDatabase(options.dbPath ?? ":memory:");
  const publicDir = resolve(options.publicDir ?? join(import.meta.dirname ?? ".", "..", "public"));
  const limiter = new RateLimiter();
  const processStartedAt = Date.now();

  const contentErrors = validateContent();
  if (contentErrors.length) {
    console.warn(`[medlearn] content validation warnings (${contentErrors.length}):`, contentErrors.slice(0, 5));
  }
  cleanupExpired(db);

  function ip(req: Request, info?: { remoteAddr?: { hostname?: string } }): string {
    return clientIpFrom(req, info?.remoteAddr?.hostname);
  }

  // ---------------------------------------------------------------------------
  // API handlers
  // ---------------------------------------------------------------------------

  async function handleAuthGuest(req: Request, remote: string): Promise<Response> {
    limit(limiter, `guest:${remote}`, 60, 3_600_000, "تم إنشاء جلسات تجريبية كثيرة من هذا العنوان. جرّب لاحقًا أو أنشئ حسابًا.");
    const existing = await optionalAuth(db, req);
    if (existing) {
      return json({ user: toPublicUser(existing.user), created: false });
    }
    const body = await readBody(req);
    let displayName = "زائر مستكشف";
    if (typeof body.displayName === "string" && body.displayName.trim()) {
      displayName = sanitizeName(clampString(body.displayName, 41));
      if (displayName.length < 2 || displayName.length > 40 || hasControlOrAngle(displayName)) {
        displayName = "زائر مستكشف";
      }
    }
    const user = createGuestUser(db, { displayName });
    const session = await createSession(db, user.id);
    logActivity(db, user.id, "guest_started");
    return jsonWithMeta(
      { user: toPublicUser(user), created: true, demoLimitNote: "حساب الزائر تجريبي ويُحذف تلقائيًا بعد 30 يوم خمول. أنشئ حسابًا طالبًا للاحتفاظ بتقدمك باسم مستخدم وكلمة مرور." },
      201,
      { "Set-Cookie": sessionCookie(req, session.token) },
    );
  }

  async function handleAuthRegister(req: Request, remote: string): Promise<Response> {
    limit(limiter, `register:${remote}`, 20, 3_600_000, "محاولات تسجيل كثيرة من هذا العنوان. حاول بعد قليل.");
    const body = await readBody(req);
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const displayName = typeof body.displayName === "string" ? sanitizeName(body.displayName) : "";
    const password = typeof body.password === "string" ? body.password : "";
    const grade = parseGrade(body.grade, false);

    if (!usernameValid(username)) {
      throw new ApiError(
        400,
        "اسم المستخدم يجب أن يكون من 3 إلى 24 حرفًا (حروف أو أرقام أو _ . -) دون مسافات.",
        "validation_error",
        { field: "username" },
      );
    }
    const nameProblem = displayNameProblem(displayName);
    if (nameProblem) throw new ApiError(400, nameProblem, "validation_error", { field: "displayName" });
    const pwProblem = passwordProblem(password);
    if (pwProblem) throw new ApiError(400, pwProblem, "validation_error", { field: "password" });

    const existingAuth = await optionalAuth(db, req);
    if (existingAuth && existingAuth.user.role === "student") {
      throw new ApiError(409, "لديك حساب طالب مسجل بالفعل. يمكنك تسجيل الخروج ثم إنشاء حساب آخر أو استخدام حسابك الحالي.", "already_registered");
    }
    const taken = getRow<{ id: number }>(db, "SELECT id FROM users WHERE username = ? LIMIT 1", username);
    if (taken) {
      throw new ApiError(409, "اسم المستخدم هذا محجوز. جرّب اسمًا آخر.", "username_taken", { field: "username" });
    }

    const passwordHash = await hashPassword(password);
    let userId: number;
    let upgraded = false;
    if (existingAuth) {
      userId = existingAuth.user.id;
      upgraded = true;
      runSql(
        db,
        "UPDATE users SET username = ?, display_name = ?, password_hash = ?, role = 'student', grade = ?, last_seen_at = ? WHERE id = ?",
        username,
        displayName,
        passwordHash,
        grade,
        nowIso(),
        userId,
      );
      // Rotate all sessions after a privilege change.
      runSql(db, "DELETE FROM sessions WHERE user_id = ?", userId);
    } else {
      const pid = publicId("usr");
      const now = nowIso();
      try {
        runSql(
          db,
          "INSERT INTO users (public_id, username, display_name, password_hash, role, grade, created_at, last_seen_at) VALUES (?, ?, ?, ?, 'student', ?, ?, ?)",
          pid,
          username,
          displayName,
          passwordHash,
          grade,
          now,
          now,
        );
      } catch (error) {
        if (String(error).includes("UNIQUE")) {
          throw new ApiError(409, "اسم المستخدم هذا محجوز. جرّب اسمًا آخر.", "username_taken", { field: "username" });
        }
        throw error;
      }
      const created = getRow<UserRow>(db, "SELECT * FROM users WHERE public_id = ?", pid);
      if (!created) throw new Error("Failed to create student");
      userId = created.id;
    }
    const user = getRow<UserRow>(db, "SELECT * FROM users WHERE id = ?", userId);
    if (!user) throw new Error("Failed to load user");
    const session = await createSession(db, userId);
    logActivity(db, userId, upgraded ? "guest_upgraded" : "account_created", user.public_id, {
      grade,
      gradeLabel: GRADE_LABELS[grade],
    });
    return jsonWithMeta(
      { user: toPublicUser(user), upgraded },
      201,
      { "Set-Cookie": sessionCookie(req, session.token) },
    );
  }

  async function handleAuthLogin(req: Request, remote: string): Promise<Response> {
    const body = await readBody(req);
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!username || !password) {
      throw new ApiError(400, "أدخل اسم المستخدم وكلمة المرور.", "validation_error");
    }
    if (username.length > 64 || password.length > 200) {
      throw new ApiError(401, "اسم المستخدم أو كلمة المرور غير صحيحة.", "invalid_credentials");
    }
    limit(limiter, `login-ip:${remote}`, 50, 600_000, "محاولات دخول كثيرة من هذا العنوان. انتظر قليلًا ثم حاول.");
    limit(limiter, `login-id:${remote}:${normalizeArabic(username)}`, 10, 600_000, "محاولات كثيرة لهذا الحساب. انتظر قليلًا ثم حاول.");

    const user = getRow<UserRow>(db, "SELECT * FROM users WHERE username = ? AND role = 'student' LIMIT 1", username);
    const ok = await verifyPassword(password, user?.password_hash ?? DUMMY_HASH);
    if (!user || !ok) {
      throw new ApiError(401, "اسم المستخدم أو كلمة المرور غير صحيحة.", "invalid_credentials");
    }
    const session = await createSession(db, user.id);
    logActivity(db, user.id, "login");
    return jsonWithMeta({ user: toPublicUser(user) }, 200, { "Set-Cookie": sessionCookie(req, session.token) });
  }

  async function handleAuthLogout(req: Request): Promise<Response> {
    const cookies = parseCookies(req.headers.get("cookie"));
    const token = cookies[SESSION_COOKIE];
    if (token) {
      const hash = await sha256Hex(token);
      runSql(db, "DELETE FROM sessions WHERE token_hash = ?", hash);
    }
    return jsonWithMeta({ ok: true }, 200, { "Set-Cookie": clearSessionCookie(req) });
  }

  async function handleMePatch(req: Request): Promise<Response> {
    const auth = await requireAuth(db, req);
    const body = await readBody(req);
    const user = auth.user;
    const sets: string[] = [];
    const params: unknown[] = [];
    let changed = false;

    if ("displayName" in body) {
      const displayName = typeof body.displayName === "string" ? sanitizeName(body.displayName) : "";
      const problem = displayNameProblem(displayName);
      if (problem) throw new ApiError(400, problem, "validation_error", { field: "displayName" });
      sets.push("display_name = ?");
      params.push(displayName);
      changed = true;
    }
    if ("grade" in body) {
      const grade = parseGrade(body.grade, true);
      sets.push("grade = ?");
      params.push(grade);
      changed = true;
    }
    let passwordChanged = false;
    if ("newPassword" in body) {
      if (user.role !== "student") {
        throw new ApiError(400, "حساب الزائر لا يملك كلمة مرور. أنشئ حسابًا طالبًا أولًا من صفحة «إنشاء حساب».", "guest_has_no_password");
      }
      const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
      if (!currentPassword || currentPassword.length > 200) {
        throw new ApiError(400, "أدخل كلمة المرور الحالية لتغيير كلمة المرور.", "validation_error", { field: "currentPassword" });
      }
      const ok = await verifyPassword(currentPassword, user.password_hash);
      if (!ok) {
        throw new ApiError(400, "كلمة المرور الحالية غير صحيحة.", "wrong_current_password", { field: "currentPassword" });
      }
      const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
      const problem = passwordProblem(newPassword);
      if (problem) throw new ApiError(400, problem, "validation_error", { field: "newPassword" });
      const newHash = await hashPassword(newPassword);
      sets.push("password_hash = ?");
      params.push(newHash);
      changed = true;
      passwordChanged = true;
    }
    if (!changed) {
      throw new ApiError(400, "لم يُرسل أي تغيير لحفظه.", "nothing_to_update");
    }
    sets.push("last_seen_at = ?");
    params.push(nowIso());
    params.push(user.id);
    runSql(db, `UPDATE users SET ${sets.join(", ")} WHERE id = ?`, ...params);
    if (passwordChanged) {
      // Sign out other devices; keep the current session active.
      runSql(db, "DELETE FROM sessions WHERE user_id = ? AND id <> ?", user.id, auth.sessionId);
    }
    const fresh = getRow<UserRow>(db, "SELECT * FROM users WHERE id = ?", user.id);
    if (!fresh) throw new Error("User disappeared during update");
    logActivity(db, user.id, passwordChanged ? "password_changed" : "profile_updated");
    return json({ user: toPublicUser(fresh), passwordChanged });
  }

  async function handleMeDelete(req: Request): Promise<Response> {
    const auth = await requireAuth(db, req);
    const body = await readBody(req);
    if (body.confirm !== true) {
      throw new ApiError(400, "أكّد رغبتك في حذف الحساب أولًا.", "confirm_required");
    }
    runSql(db, "DELETE FROM users WHERE id = ?", auth.user.id);
    return jsonWithMeta({ ok: true, deleted: true }, 200, { "Set-Cookie": clearSessionCookie(req) });
  }

  async function handleCurriculum(req: Request): Promise<Response> {
    const auth = await optionalAuth(db, req);
    const curriculum = getCurriculum();
    const progress = auth ? getUserProgressMap(db, auth.user.id) : null;
    return json({ ...curriculum, progress });
  }

  async function handleLessonDetail(req: Request, slug: string): Promise<Response> {
    const auth = await optionalAuth(db, req);
    const detail = getLessonDetail(slug);
    if (!detail) throw new ApiError(404, "هذا الدرس غير موجود.", "lesson_not_found");
    const stat = auth ? getUserLessonStats(db, auth.user.id)[slug] : null;
    let inProgressAttemptId: number | null = null;
    if (auth) {
      const row = getRow<{ id: number }>(
        db,
        "SELECT id FROM quiz_attempts WHERE user_id = ? AND set_id = ? AND status = 'in_progress' ORDER BY id DESC LIMIT 1",
        auth.user.id,
        slug,
      );
      inProgressAttemptId = row?.id ?? null;
    }
    return json({
      lesson: detail,
      neighbors: getNeighbors(slug),
      userProgress: stat ? { ...stat, inProgressAttemptId } : null,
    });
  }

  async function handleQuizzes(req: Request): Promise<Response> {
    const auth = await optionalAuth(db, req);
    const stats = new Map<string, { bestScore: number | null; completedCount: number; lastCompletedAt: string | null; inProgressAttemptId: number | null }>();
    if (auth) {
      const completed = allRows<{ set_id: string; best: number | null; n: number; last: string | null }>(
        db,
        `SELECT set_id, MAX(score) AS best, COUNT(*) AS n, MAX(completed_at) AS last
         FROM quiz_attempts WHERE user_id = ? AND status = 'completed' GROUP BY set_id`,
        auth.user.id,
      );
      for (const c of completed) {
        stats.set(c.set_id, {
          bestScore: c.best === null ? null : Math.round(Number(c.best) * 10) / 10,
          completedCount: c.n,
          lastCompletedAt: c.last,
          inProgressAttemptId: null,
        });
      }
      const inProgress = allRows<{ id: number; set_id: string }>(
        db,
        "SELECT id, set_id FROM quiz_attempts WHERE user_id = ? AND status = 'in_progress' ORDER BY id ASC",
        auth.user.id,
      );
      for (const p of inProgress) {
        const cur = stats.get(p.set_id) ?? { bestScore: null, completedCount: 0, lastCompletedAt: null, inProgressAttemptId: null };
        cur.inProgressAttemptId = p.id;
        stats.set(p.set_id, cur);
      }
    }
    const sets = getAllQuizMeta().map((meta) => ({
      ...meta,
      stats: auth
        ? stats.get(meta.id) ?? { bestScore: null, completedCount: 0, lastCompletedAt: null, inProgressAttemptId: null }
        : null,
    }));
    return json({ sets });
  }

  async function handleProgressPost(req: Request): Promise<Response> {
    const auth = await requireAuth(db, req);
    const body = await readBody(req);
    const lessonSlug = typeof body.lessonSlug === "string" ? body.lessonSlug : "";
    const action = typeof body.action === "string" ? body.action : "view";
    if (action !== "view" && action !== "complete") {
      throw new ApiError(400, "الإجراء المطلوب غير معروف.", "invalid_action");
    }
    const lesson = getLesson(lessonSlug);
    if (!lesson) throw new ApiError(404, "هذا الدرس غير موجود.", "lesson_not_found");
    const now = nowIso();
    const userId = auth.user.id;
    if (action === "complete") {
      runSql(
        db,
        `INSERT INTO lesson_progress (user_id, lesson_slug, status, completed_at, last_viewed_at, view_count)
         VALUES (?, ?, 'completed', ?, ?, 1)
         ON CONFLICT(user_id, lesson_slug) DO UPDATE SET
           status = 'completed',
           completed_at = COALESCE(lesson_progress.completed_at, excluded.completed_at),
           last_viewed_at = excluded.last_viewed_at,
           view_count = lesson_progress.view_count + 1`,
        userId,
        lessonSlug,
        now,
        now,
      );
      logActivity(db, userId, "lesson_completed", lessonSlug);
    } else {
      runSql(
        db,
        `INSERT INTO lesson_progress (user_id, lesson_slug, status, completed_at, last_viewed_at, view_count)
         VALUES (?, ?, 'in_progress', NULL, ?, 1)
         ON CONFLICT(user_id, lesson_slug) DO UPDATE SET
           last_viewed_at = excluded.last_viewed_at,
           view_count = lesson_progress.view_count + 1`,
        userId,
        lessonSlug,
        now,
      );
      logActivity(db, userId, "lesson_viewed", lessonSlug);
    }
    const row = getRow<{ status: string; completed_at: string | null; last_viewed_at: string; view_count: number }>(
      db,
      "SELECT status, completed_at, last_viewed_at, view_count FROM lesson_progress WHERE user_id = ? AND lesson_slug = ?",
      userId,
      lessonSlug,
    );
    const stat = getUserLessonStats(db, userId)[lessonSlug];
    return json({
      progress: {
        lessonSlug,
        status: row?.status ?? "in_progress",
        completedAt: row?.completed_at ?? null,
        lastViewedAt: row?.last_viewed_at ?? now,
        viewCount: row?.view_count ?? 1,
        bestScore: stat?.bestScore ?? null,
      },
    });
  }

  function loadOwnedAttempt(userId: number, attemptId: number): AttemptRow {
    const attempt = getRow<AttemptRow>(db, "SELECT * FROM quiz_attempts WHERE id = ? AND user_id = ?", attemptId, userId);
    if (!attempt) throw new ApiError(404, "لم نعثر على هذه المحاولة.", "attempt_not_found");
    return attempt;
  }

  async function handleStartAttempt(req: Request, setId: string): Promise<Response> {
    const auth = await requireAuth(db, req);
    limit(limiter, `attempt-start:${auth.user.id}`, 60, 600_000, "بدأت محاولات كثيرة خلال وقت قصير. خذ نفسًا وحاول بعد قليل.");
    const set = getQuizSet(setId);
    if (!set) throw new ApiError(404, "هذا الاختبار غير موجود.", "quiz_not_found");
    const userId = auth.user.id;
    const existing = getRow<AttemptRow>(
      db,
      "SELECT * FROM quiz_attempts WHERE user_id = ? AND set_id = ? AND status = 'in_progress' ORDER BY id DESC LIMIT 1",
      userId,
      setId,
    );
    let attempt = existing;
    let resumed = false;
    if (attempt) {
      resumed = true;
    } else {
      const now = nowIso();
      runSql(
        db,
        `INSERT INTO quiz_attempts (user_id, set_id, set_type, subject_id, lesson_slug, status, score, correct_count, answered_count, total_count, started_at)
         VALUES (?, ?, ?, ?, ?, 'in_progress', 0, 0, 0, ?, ?)`,
        userId,
        setId,
        set.type,
        set.subjectId,
        set.lessonSlug,
        set.questions.length,
        now,
      );
      const newId = getRow<{ id: number }>(db, "SELECT last_insert_rowid() AS id")?.id;
      if (!newId) throw new Error("Failed to create attempt");
      attempt = loadOwnedAttempt(userId, newId);
      logActivity(db, userId, "quiz_started", setId, { attemptId: attempt.id });
    }
    return json({
      attempt: toPublicAttempt(attempt),
      questions: getSanitizedQuestions(setId),
      resumed,
    });
  }

  async function handleAnswer(req: Request, attemptIdRaw: string): Promise<Response> {
    const auth = await requireAuth(db, req);
    const userId = auth.user.id;
    limit(limiter, `answer:${userId}`, 300, 60_000, "ترسل إجابات بسرعة كبيرة. تمهّل قليلًا.");
    const attemptId = idParam(attemptIdRaw);
    const attempt = loadOwnedAttempt(userId, attemptId);
    if (attempt.status !== "in_progress") {
      throw new ApiError(409, "هذه المحاولة مغلقة ولا يمكن تعديل إجاباتها.", "attempt_closed");
    }
    const set = getQuizSet(attempt.set_id);
    if (!set) throw new ApiError(404, "هذا الاختبار غير موجود.", "quiz_not_found");
    const body = await readBody(req);
    const questionId = typeof body.questionId === "string" ? body.questionId : "";
    const index = set.questions.findIndex((q) => q.id === questionId);
    if (index < 0) throw new ApiError(400, "السؤال لا ينتمي إلى هذه المحاولة.", "question_not_in_attempt");
    const question = set.questions[index];

    if (!Array.isArray(body.selected) || !body.selected.every((n) => typeof n === "number" && Number.isInteger(n))) {
      throw new ApiError(400, "اختر إجابة صحيحة أولًا.", "invalid_selection");
    }
    const selected = [...new Set(body.selected as number[])].sort((a, b) => a - b);
    if (selected.some((i) => i < 0 || i >= question.options.length) || selected.length === 0) {
      throw new ApiError(400, "اختر إجابة صحيحة أولًا.", "invalid_selection");
    }
    if ((question.type === "mcq" || question.type === "boolean") && selected.length !== 1) {
      throw new ApiError(400, "هذا السؤال يقبل إجابة واحدة فقط.", "invalid_selection");
    }

    const already = getRow<{ id: number }>(
      db,
      "SELECT id FROM quiz_answers WHERE attempt_id = ? AND question_id = ?",
      attempt.id,
      questionId,
    );
    if (already) {
      throw new ApiError(409, "تمت الإجابة على هذا السؤال بالفعل.", "already_answered");
    }

    const correct = [...question.correct].sort((a, b) => a - b);
    const isCorrect = selected.length === correct.length && selected.every((v, i) => v === correct[i]);
    const now = nowIso();
    try {
      runSql(
        db,
        `INSERT INTO quiz_answers (attempt_id, user_id, question_id, selected_json, is_correct, misconception_id, misconception_label, answered_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        attempt.id,
        userId,
        questionId,
        JSON.stringify(selected),
        isCorrect ? 1 : 0,
        isCorrect ? null : question.misconception.id,
        isCorrect ? null : question.misconception.labelAr,
        now,
      );
    } catch (error) {
      if (String(error).includes("UNIQUE")) {
        throw new ApiError(409, "تمت الإجابة على هذا السؤال بالفعل.", "already_answered");
      }
      throw error;
    }
    runSql(
      db,
      "UPDATE quiz_attempts SET answered_count = answered_count + 1, correct_count = correct_count + ? WHERE id = ?",
      isCorrect ? 1 : 0,
      attempt.id,
    );
    logActivity(db, userId, "question_answered", questionId, { attemptId: attempt.id, isCorrect, setId: attempt.set_id });
    const updated = loadOwnedAttempt(userId, attempt.id);
    return json({
      questionId,
      selected,
      isCorrect,
      correct,
      explanation: question.explanation,
      refs: question.refs,
      misconception: isCorrect ? null : question.misconception,
      attempt: toPublicAttempt(updated),
    });
  }

  async function handleFinishAttempt(req: Request, attemptIdRaw: string): Promise<Response> {
    const auth = await requireAuth(db, req);
    const userId = auth.user.id;
    const attemptId = idParam(attemptIdRaw);
    let attempt = loadOwnedAttempt(userId, attemptId);
    if (attempt.status === "completed") {
      return json(buildAttemptView(db, attempt));
    }
    if (attempt.status !== "in_progress") {
      throw new ApiError(409, "هذه المحاولة لم تعد قابلة للإنهاء.", "attempt_closed");
    }
    if (attempt.answered_count < attempt.total_count) {
      const remaining = attempt.total_count - attempt.answered_count;
      throw new ApiError(409, `أجب عن جميع الأسئلة قبل إنهاء الاختبار (بقي ${remaining}).`, "incomplete_attempt", { remaining });
    }
    const now = nowIso();
    const score = attempt.total_count > 0 ? Math.round((attempt.correct_count / attempt.total_count) * 1000) / 10 : 0;
    const duration = Math.max(0, Math.round((Date.now() - new Date(attempt.started_at).getTime()) / 1000));
    runSql(
      db,
      "UPDATE quiz_attempts SET status = 'completed', score = ?, completed_at = ?, duration_seconds = ? WHERE id = ? AND status = 'in_progress'",
      score,
      now,
      duration,
      attempt.id,
    );
    logActivity(db, userId, "quiz_completed", attempt.set_id, {
      attemptId: attempt.id,
      score,
      correctCount: attempt.correct_count,
      totalCount: attempt.total_count,
    });
    attempt = loadOwnedAttempt(userId, attempt.id);
    return json(buildAttemptView(db, attempt));
  }

  async function handleTutorMessage(req: Request): Promise<Response> {
    const auth = await requireAuth(db, req);
    const body = await readBody(req);
    const message = typeof body.message === "string" ? body.message : "";
    if (!message.trim()) throw new ApiError(400, "اكتب سؤالًا أو إجابة أولًا.", "empty_message");
    if (message.length > MAX_MESSAGE_LENGTH) {
      throw new ApiError(413, "الرسالة طويلة جدًا. اجعلها أقل من 1200 حرف.", "message_too_long");
    }
    limit(limiter, `tutor:${auth.user.id}`, 60, 60_000, "أرسلت رسائل كثيرة بسرعة. خذ لحظة للتفكير ثم تابع.");
    const reply = engineTutorMessage(db, auth.user.id, message);
    logActivity(db, auth.user.id, "tutor_message", reply.state.conceptId ?? undefined, {
      kind: (reply.message.meta as { kind?: string } | null)?.kind ?? "reply",
    });
    return json(wrapTutorReply(reply));
  }

  async function handleTutorAction(req: Request): Promise<Response> {
    const auth = await requireAuth(db, req);
    const body = await readBody(req);
    const action = typeof body.action === "string" ? body.action : "";
    if (!["hint", "explain", "reset", "topic"].includes(action)) {
      throw new ApiError(400, "إجراء غير معروف.", "unknown_action");
    }
    if (action === "topic") {
      if (typeof body.conceptId !== "string" || !body.conceptId) {
        throw new ApiError(400, "اختر مفهومًا أولًا.", "concept_required");
      }
    }
    limit(limiter, `tutor:${auth.user.id}`, 60, 60_000, "أرسلت طلبات كثيرة بسرعة. خذ لحظة ثم تابع.");
    const reply = engineTutorAction(db, auth.user.id, action, typeof body.conceptId === "string" ? body.conceptId : undefined);
    logActivity(db, auth.user.id, `tutor_${action}`, typeof body.conceptId === "string" ? body.conceptId : reply.state.conceptId ?? undefined);
    return json(wrapTutorReply(reply));
  }

  // ---------------------------------------------------------------------------
  // API router
  // ---------------------------------------------------------------------------

  async function handleApi(req: Request, url: URL, remote: string): Promise<Response> {
    const method = req.method.toUpperCase();
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const isMutation = !["GET", "HEAD", "OPTIONS"].includes(method);
    if (method === "OPTIONS") {
      throw new ApiError(405, "هذا الخادم لا يدعم الطلبات عبر المصادر المختلفة.", "method_not_allowed");
    }
    if (isMutation) assertMutationAllowed(req);

    // --- Public content & health ---
    if (method === "GET" && path === "/api/health") {
      const database = getRow<{ ok: number }>(db, "SELECT 1 AS ok");
      return json({
        ok: database?.ok === 1,
        service: "medlearn-egypt",
        time: nowIso(),
        uptimeSeconds: Math.max(0, Math.round((Date.now() - processStartedAt) / 1000)),
        contentErrors: validateContent().length,
        database: database?.ok === 1 ? "ok" : "error",
      });
    }
    if (method === "GET" && path === "/api/overview") return json(buildOverview());
    if (method === "GET" && path === "/api/curriculum") return handleCurriculum(req);
    if (method === "GET" && path === "/api/references") return json({ references: REFERENCES });
    if (method === "GET" && path === "/api/quizzes") return handleQuizzes(req);

    let m = path.match(/^\/api\/lessons\/([^/]+)$/);
    if (method === "GET" && m) return handleLessonDetail(req, decodeSegment(m[1]));

    // --- Auth ---
    if (method === "POST" && path === "/api/auth/guest") return handleAuthGuest(req, remote);
    if (method === "POST" && path === "/api/auth/register") return handleAuthRegister(req, remote);
    if (method === "POST" && path === "/api/auth/login") return handleAuthLogin(req, remote);
    if (method === "POST" && path === "/api/auth/logout") return handleAuthLogout(req);
    if (method === "GET" && path === "/api/auth/me") {
      const auth = await optionalAuth(db, req);
      return json({ authenticated: Boolean(auth), user: auth ? toPublicUser(auth.user) : null });
    }

    // --- Account ---
    if (path === "/api/me") {
      if (method === "PATCH") return handleMePatch(req);
      if (method === "DELETE") return handleMeDelete(req);
      if (method === "GET") {
        const auth = await requireAuth(db, req);
        return json({ user: toPublicUser(auth.user) });
      }
    }
    if (method === "GET" && path === "/api/me/export") {
      const auth = await requireAuth(db, req);
      return handleMeExportFor(req, auth);
    }

    // --- Progress ---
    if (method === "POST" && path === "/api/progress") return handleProgressPost(req);

    // --- Quizzes & attempts ---
    m = path.match(/^\/api\/quizzes\/([^/]+)\/attempts$/);
    if (method === "POST" && m) return handleStartAttempt(req, decodeSegment(m[1]));

    m = path.match(/^\/api\/attempts\/([^/]+)\/answers$/);
    if (method === "POST" && m) return handleAnswer(req, m[1]);

    m = path.match(/^\/api\/attempts\/([^/]+)\/finish$/);
    if (method === "POST" && m) return handleFinishAttempt(req, m[1]);

    m = path.match(/^\/api\/attempts\/([^/]+)$/);
    if (method === "GET" && m) {
      const auth = await requireAuth(db, req);
      const attempt = loadOwnedAttempt(auth.user.id, idParam(m[1]));
      return json(buildAttemptView(db, attempt));
    }

    // --- Analytics ---
    if (method === "GET" && path === "/api/analytics") {
      const auth = await requireAuth(db, req);
      return json(buildAnalytics(db, auth.user.id));
    }

    // --- Tutor ---
    if (method === "GET" && path === "/api/tutor") {
      const auth = await requireAuth(db, req);
      return json(getTutorPayload(db, auth.user.id));
    }
    if (method === "POST" && path === "/api/tutor/message") return handleTutorMessage(req);
    if (method === "POST" && path === "/api/tutor/action") return handleTutorAction(req);

    throw new ApiError(404, "المسار المطلوب غير موجود.", "not_found");
  }

  async function handleMeExportFor(_req: Request, auth: AuthContext): Promise<Response> {
    const userId = auth.user.id;
    const progress = allRows<{ lesson_slug: string; status: string; completed_at: string | null; last_viewed_at: string; view_count: number }>(
      db,
      "SELECT lesson_slug, status, completed_at, last_viewed_at, view_count FROM lesson_progress WHERE user_id = ? ORDER BY last_viewed_at DESC",
      userId,
    ).map((p) => ({ ...p, titleAr: getLesson(p.lesson_slug)?.titleAr ?? p.lesson_slug }));
    const attempts = allRows<AttemptRow>(db, "SELECT * FROM quiz_attempts WHERE user_id = ? ORDER BY id DESC", userId).map((a) => ({
      ...toPublicAttempt(a),
      titleAr: getQuizSet(a.set_id)?.titleAr ?? a.set_id,
    }));
    const answers = allRows<AnswerRow>(db, "SELECT * FROM quiz_answers WHERE user_id = ? ORDER BY id DESC", userId).map((a) => {
      let selected: unknown = [];
      try {
        selected = JSON.parse(a.selected_json || "[]");
      } catch {
        selected = [];
      }
      return {
        attemptId: a.attempt_id,
        questionId: a.question_id,
        selected,
        isCorrect: Boolean(a.is_correct),
        answeredAt: a.answered_at,
      };
    });
    const messages = allRows<{ role: string; content: string; created_at: string }>(
      db,
      "SELECT role, content, created_at FROM tutor_messages WHERE user_id = ? ORDER BY id ASC",
      userId,
    );
    const tutorState = getRow<{ concept_id: string | null; step: number; completed: number }>(
      db,
      "SELECT concept_id, step, completed FROM tutor_state WHERE user_id = ?",
      userId,
    );
    const activityCount = getRow<{ n: number }>(db, "SELECT COUNT(*) AS n FROM activity_log WHERE user_id = ?", userId)?.n ?? 0;
    logActivity(db, userId, "data_exported");
    return jsonWithMeta(
      {
        exportedAt: nowIso(),
        service: "MedLearn Egypt",
        account: toPublicUser(auth.user),
        progress,
        quizAttempts: attempts,
        quizAnswers: answers,
        tutor: { state: tutorState ?? null, messages },
        activityCount,
        note: "هذه نسخة كاملة من بياناتك المخزنة في ميدليرن مصر. لا تتضمن كلمة المرور المشفرة أو رموز الجلسات.",
      },
      200,
      { "Content-Disposition": 'attachment; filename="medlearn-egypt-data-export.json"' },
    );
  }

  // ---------------------------------------------------------------------------
  // Static files + SPA fallback
  // ---------------------------------------------------------------------------

  async function handleStatic(req: Request, url: URL): Promise<Response> {
    const method = req.method.toUpperCase();
    if (method !== "GET" && method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { "Content-Type": "text/plain; charset=utf-8", Allow: "GET, HEAD" } });
    }
    let pathname: string;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return new Response("Bad request", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
    if (pathname.includes("\0")) {
      return new Response("Bad request", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
    const rel = pathname.replace(/^\/+/, "");
    const segments = rel.split(/[\\/]/);
    if (segments.some((s) => s === "..")) {
      return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
    let filePath = resolve(publicDir, rel);
    if (filePath !== publicDir && !filePath.startsWith(publicDir + sep)) {
      return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
    let stat = await statSafe(filePath);
    if (stat?.isDirectory) {
      filePath = join(filePath, "index.html");
      stat = await statSafe(filePath);
    }
    if (!stat?.isFile) {
      if (rel !== "" && extname(rel) !== "") {
        return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      }
      filePath = join(publicDir, "index.html");
      stat = await statSafe(filePath);
      if (!stat?.isFile) {
        return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      }
    }
    const ext = extname(filePath).toLowerCase();
    const data = await Deno.readFile(filePath);
    const headers = new Headers();
    headers.set("Content-Type", MIME[ext] ?? "application/octet-stream");
    const cacheControl = ext === ".woff2"
      ? "public, max-age=31536000, immutable"
      : [".js", ".css", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".ico"].includes(ext)
        ? "public, max-age=3600"
        : "no-cache";
    headers.set("Cache-Control", cacheControl);
    return new Response(method === "HEAD" ? null : data, { status: 200, headers });
  }

  async function route(req: Request, info?: { remoteAddr?: { hostname?: string } }): Promise<Response> {
    const url = new URL(req.url);
    const remote = ip(req, info);
    const secure = url.protocol === "https:" || req.headers.get("x-forwarded-proto")?.split(",")[0].trim() === "https";
    const requestId = crypto.randomUUID();
    const startedAt = Date.now();
    let res: Response;
    try {
      if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
        res = await handleApi(req, url, remote);
      } else {
        res = await handleStatic(req, url);
      }
    } catch (error) {
      if (error instanceof ApiError) {
        res = json(
          { error: { code: error.code, message: error.message, ...(error.details !== undefined ? { details: error.details } : {}) } },
          { status: error.status },
        );
      } else {
        console.error(JSON.stringify({
          event: "medlearn.unhandled_error",
          requestId,
          method: req.method,
          path: url.pathname,
          status: 500,
          error: error instanceof Error ? error.message : String(error),
        }));
        res = json({ error: { code: "internal_error", message: "حدث خطأ غير متوقع في الخادم. حاول مرة أخرى." } }, { status: 500 });
      }
    }
    if (res.status >= 400) {
      console.warn(JSON.stringify({
        event: "medlearn.http_error",
        requestId,
        method: req.method,
        path: url.pathname,
        status: res.status,
        durationMs: Date.now() - startedAt,
      }));
    }
    return applySecurityHeaders(res, secure, requestId);
  }

  function applySecurityHeaders(res: Response, secure: boolean, requestId: string): Response {
    const headers = new Headers(res.headers);
    headers.set("X-Request-ID", requestId);
    headers.set("Content-Security-Policy", CSP);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("X-Frame-Options", "DENY");
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
    headers.set("Cross-Origin-Opener-Policy", "same-origin");
    if (secure) headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  }

  return {
    fetch: route,
    db,
    close: () => {
      try {
        db.close();
      } catch {
        // already closed
      }
    },
  };
}

async function statSafe(path: string) {
  try {
    return await Deno.stat(path);
  } catch {
    return null;
  }
}
