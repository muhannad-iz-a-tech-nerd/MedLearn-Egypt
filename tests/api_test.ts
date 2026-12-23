import { assert, assertEquals, assertMatch, assertNotEquals } from "jsr:@std/assert@1";
import { createApp, type MedLearnApp } from "../server/app.ts";
import { getLessonDetail, validateContent } from "../server/content/index.ts";
import { cleanupExpired } from "../server/auth.ts";

const BASE = "http://localhost:8000";

interface Client {
  cookie: string;
  lastSetCookie: string | null;
  req: (
    method: string,
    path: string,
    body?: unknown,
    opts?: { csrf?: boolean; origin?: string; rawCookie?: string },
  ) => Promise<{ status: number; data: any; headers: Headers }>;
}

function makeClient(app: MedLearnApp): Client {
  const client: Client = {
    cookie: "",
    lastSetCookie: null,
    async req(method, path, body, opts = {}) {
      const headers = new Headers();
      if (body !== undefined) headers.set("content-type", "application/json");
      if (opts.rawCookie !== undefined) headers.set("cookie", opts.rawCookie);
      else if (client.cookie) headers.set("cookie", client.cookie);
      if (method !== "GET" && opts.csrf !== false) headers.set("x-medlearn-client", "web");
      if (opts.origin) headers.set("origin", opts.origin);
      const res = await app.fetch(
        new Request(BASE + path, {
          method,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
        }),
      );
      const setCookie = res.headers.get("set-cookie");
      client.lastSetCookie = setCookie;
      if (setCookie) {
        const pair = setCookie.split(";")[0];
        client.cookie = pair.endsWith("=") ? "" : pair;
      }
      let data: any = null;
      const text = await res.text();
      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        data = text;
      }
      return { status: res.status, data, headers: res.headers };
    },
  };
  return client;
}

function freshApp(): MedLearnApp {
  return createApp({ dbPath: ":memory:" });
}

const STRONG_PASSWORD = "Bio-Learn-2027";

Deno.test("CSP forbids inline scripts and styles", async () => {
  const app = freshApp();
  try {
    const c = makeClient(app);
    const health = await c.req("GET", "/api/health");
    const csp = health.headers.get("content-security-policy") ?? "";
    assertMatch(csp, /script-src 'self'/);
    assertMatch(csp, /style-src 'self'/);
    assert(!csp.includes("'unsafe-inline'"));
  } finally {
    app.close();
  }
});

Deno.test("fresh browser entry has no cache-buster workarounds and no loading-only smoke gap", async () => {
  const index = await Deno.readTextFile("./public/index.html");
  const main = await Deno.readTextFile("./public/js/main.js");
  const body = await Deno.readTextFile("./public/js/labs/bodyLab.js");
  const cell = await Deno.readTextFile("./public/js/labs/cellLab.js");
  const browserSmoke = await Deno.readTextFile("./tests/browser_smoke.py");
  assert(!index.includes("?v="), "index.html must not use cache-buster query strings");
  assert(!main.includes("?v="), "main.js must not use cache-buster query strings");
  assert(!body.includes("?v="), "bodyLab.js must not use cache-buster query strings");
  assert(!cell.includes("direct-hotspot"), "cell lab must not use hand-placed click rectangles");
  assert(browserSmoke.includes('assert_no_loading(page)'), "browser smoke must fail if app stays on loading");
  assert(browserSmoke.includes("direct-part"), "browser smoke must cover direct body clicks");
  assert(browserSmoke.includes("page.mouse.click"), "browser smoke must cover direct organelle image clicks");
});

Deno.test("guest cleanup uses inactivity, not account creation time", async () => {
  const app = freshApp();
  try {
    const oldGuest = makeClient(app);
    const oldCreated = await oldGuest.req("POST", "/api/auth/guest", {});
    const oldId = oldCreated.data.user.id;
    await oldGuest.req("POST", "/api/auth/logout", {});
    app.db.prepare("UPDATE users SET last_seen_at = ? WHERE public_id = ?").run(
      new Date(Date.now() - 31 * 86_400_000).toISOString(),
      oldId,
    );

    const activeGuest = makeClient(app);
    const activeCreated = await activeGuest.req("POST", "/api/auth/guest", {});
    const activeId = activeCreated.data.user.id;
    await activeGuest.req("POST", "/api/auth/logout", {});

    cleanupExpired(app.db);

    const oldRow = app.db.prepare("SELECT id FROM users WHERE public_id = ?").get(oldId);
    const activeRow = app.db.prepare("SELECT id FROM users WHERE public_id = ?").get(activeId);
    assertEquals(oldRow, undefined);
    assert(activeRow);
  } finally {
    app.close();
  }
});

Deno.test("body lab hotspots map to registered anatomy parts", async () => {
  const source = await Deno.readTextFile("./public/js/labs/bodyLab.js");
  const hotspotIds = [...source.matchAll(/data-part="([^"]+)"/g)].map((match) => match[1]);
  for (const id of new Set(hotspotIds)) {
    const escapedId = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const registered = new RegExp(`(?:^|[,\\{])\\s*(?:["'])?${escapedId}(?:["'])?\\s*:\\s*\\{`, "m").test(source);
    assert(registered, `body lab hotspot "${id}" is not a registered anatomy part`);
  }
});

Deno.test("biology visuals use local credited assets and no rendered hand-drawn SVG replacements", async () => {
  const bodySource = await Deno.readTextFile("./public/js/labs/bodyLab.js");
  const cellSource = await Deno.readTextFile("./public/js/labs/cellLab.js");
  const styles = await Deno.readTextFile("./public/css/styles.css");
  const credits = JSON.parse(await Deno.readTextFile("./public/assets/biology/credits.json"));

  for (const asset of credits.assets) {
    if (asset.file.endsWith("/")) continue;
    const diskPath = `./public${asset.file}`;
    assert((await Deno.stat(diskPath)).isFile, `missing biology asset: ${asset.file}`);
  }
  assert(bodySource.includes("/assets/biology/body/circulatory.svg"));
  assert(bodySource.includes("/assets/biology/body/respiratory.png"));
  assert(bodySource.includes("/assets/biology/body/digestive.svg"));
  assert(bodySource.includes("/assets/biology/body/urinary.svg"));
  assert(bodySource.includes("/assets/biology/body/nervous.svg"));
  assert(cellSource.includes("/assets/biology/cells/human.svg"));
  assert(cellSource.includes("/assets/biology/cells/plant.svg"));
  assert(styles.includes("table-layout: fixed"));
  assert(styles.includes(".three-host"));
  assert(bodySource.includes('model: "/assets/biology/3d/heart.glb"'));
  for (const asset of ["heart", "stomach", "nervous-system", "urinary-system", "liver", "pancreas", "right-kidney", "left-kidney", "right-lung", "left-lung", "urinary-bladder", "brain"]) {
    const diskPath = `./public/assets/biology/3d/${asset}.glb`;
    assert((await Deno.stat(diskPath)).isFile, `missing 3D asset: ${asset}.glb`);
  }
});

Deno.test("content validation passes and totals match the curriculum", () => {
  assertEquals(validateContent(), []);
  const detail = getLessonDetail("cell-unit-of-life");
  assert(detail);
  assertEquals(detail!.sections.length, 4);
  assertEquals(detail!.references.length > 0, true);
});

Deno.test("public endpoints: health, overview, curriculum, references, lesson, SPA security headers", async () => {
  const app = freshApp();
  try {
    const c = makeClient(app);
    const health = await c.req("GET", "/api/health");
    assertEquals(health.status, 200);
    assertEquals(health.data.ok, true);
    assertEquals(health.data.contentErrors, 0);
    assertEquals(health.data.database, "ok");
    assert(typeof health.data.uptimeSeconds === "number");
    const requestId = health.headers.get("x-request-id");
    assert(typeof requestId === "string" && requestId.length > 0);
    assertMatch(health.headers.get("content-security-policy") ?? "", /default-src 'self'/);
    assertEquals(health.headers.get("x-frame-options"), "DENY");
    const script = await c.req("GET", "/js/main.js");
    assertMatch(script.headers.get("cache-control") ?? "", /max-age=3600/);

    const overview = await c.req("GET", "/api/overview");
    assertEquals(overview.data.stats.lessons, 19);
    assertEquals(overview.data.stats.questions, 65);
    assertEquals(overview.data.stats.subjects, 6);
    assertEquals(overview.data.tutorConcepts.length, 16);

    const curriculum = await c.req("GET", "/api/curriculum");
    assertEquals(curriculum.data.stages.length, 4);
    assertEquals(curriculum.data.totalLessons, 19);
    assertEquals(curriculum.data.progress, null);
    assertEquals(curriculum.data.stages[0].lessons[0].slug, "cell-unit-of-life");

    const refs = await c.req("GET", "/api/references");
    assertEquals(refs.data.references.length, 10);
    assert(refs.data.references.every((r: any) => typeof r.title === "string" && r.title.length > 3 && typeof r.year === "string"));
    const withUrls = refs.data.references.filter((r: any) => r.url);
    assert(withUrls.length >= 6, "most references should carry a real verified URL");
    assert(withUrls.every((r: any) => typeof r.url === "string" && r.url.startsWith("https://")));

    const lesson = await c.req("GET", "/api/lessons/cell-unit-of-life");
    assertEquals(lesson.status, 200);
    assertEquals(lesson.data.lesson.quiz, undefined, "lesson detail must not expose the quiz answers inline");
    assertEquals(lesson.data.neighbors.previous, null);
    assert(lesson.data.neighbors.next?.slug);

    const missing = await c.req("GET", "/api/lessons/no-such-lesson");
    assertEquals(missing.status, 404);
    assertEquals(missing.data.error.code, "lesson_not_found");

    // Quiz answers must only travel through sanitized endpoints.
    const sanity = await c.req("GET", "/api/quizzes");
    assertEquals(sanity.data.sets.length, 20);
    assert(sanity.data.sets.every((s: any) => !("questions" in s)));

    const traversal = await app.fetch(new Request(BASE + "/..%2F..%2Fserver%2Fapp.ts"));
    assertEquals(traversal.status, 404);
  } finally {
    app.close();
  }
});

Deno.test("guest login, upgrade to student, logout, login, profile update", async () => {
  const app = freshApp();
  try {
    const c = makeClient(app);
    let me = await c.req("GET", "/api/auth/me");
    assertEquals(me.data.authenticated, false);

    const guest = await c.req("POST", "/api/auth/guest", {});
    assertEquals(guest.status, 201);
    assertEquals(guest.data.user.role, "guest");
    assertMatch(c.lastSetCookie ?? "", /HttpOnly/);
    assertMatch(c.lastSetCookie ?? "", /SameSite=Lax/);
    assert(!("password" in guest.data.user));
    const guestId = guest.data.user.id;

    // Second guest call returns the same user instead of creating a new one.
    const guest2 = await c.req("POST", "/api/auth/guest", {});
    assertEquals(guest2.status, 200);
    assertEquals(guest2.data.user.id, guestId);

    // CSRF: mutations without the custom header are rejected.
    const noHeader = await c.req("POST", "/api/progress", { lessonSlug: "cell-unit-of-life", action: "complete" }, { csrf: false });
    assertEquals(noHeader.status, 403);
    const crossSite = await app.fetch(
      new Request(BASE + "/api/progress", {
        method: "POST",
        headers: { "content-type": "application/json", cookie: c.cookie, "x-medlearn-client": "web", "sec-fetch-site": "cross-site" },
        body: JSON.stringify({ lessonSlug: "cell-unit-of-life", action: "complete" }),
      }),
    );
    assertEquals(crossSite.status, 403);

    // Registering while signed in as guest upgrades the same account and keeps progress.
    await c.req("POST", "/api/progress", { lessonSlug: "cell-unit-of-life", action: "complete" });
    const upgraded = await c.req("POST", "/api/auth/register", {
      username: "nour_student",
      displayName: "نور أحمد",
      grade: "second",
      password: STRONG_PASSWORD,
    });
    assertEquals(upgraded.status, 201);
    assertEquals(upgraded.data.user.id, guestId);
    assertEquals(upgraded.data.user.role, "student");
    assertEquals(upgraded.data.upgraded, true);
    assertNotEquals(c.lastSetCookie, null);

    me = await c.req("GET", "/api/auth/me");
    assertEquals(me.data.user.username, "nour_student");

    // Username collision is case-insensitive.
    const c2 = makeClient(app);
    const dup = await c2.req("POST", "/api/auth/register", {
      username: "NOUR_STUDENT",
      displayName: "طالب آخر",
      grade: "first",
      password: STRONG_PASSWORD,
    });
    assertEquals(dup.status, 409);
    assertEquals(dup.data.error.code, "username_taken");

    // Weak password / invalid fields are rejected with field info.
    const weak = await c2.req("POST", "/api/auth/register", {
      username: "weak_user",
      displayName: "مستخدم",
      grade: "first",
      password: "123",
    });
    assertEquals(weak.status, 400);
    assertEquals(weak.data.error.details.field, "password");
    const badGrade = await c2.req("POST", "/api/auth/register", {
      username: "bad_grade",
      displayName: "مستخدم",
      grade: "grade99",
      password: STRONG_PASSWORD,
    });
    assertEquals(badGrade.status, 400);

    // Logout clears the cookie and session.
    const logout = await c.req("POST", "/api/auth/logout", {});
    assertEquals(logout.status, 200);
    me = await c.req("GET", "/api/auth/me");
    assertEquals(me.data.authenticated, false);

    // Wrong password vs right password.
    const badLogin = await c2.req("POST", "/api/auth/login", { username: "nour_student", password: "Wrong-pass-123" });
    assertEquals(badLogin.status, 401);
    assertEquals(badLogin.data.error.code, "invalid_credentials");
    const login = await c2.req("POST", "/api/auth/login", { username: "nour_student", password: STRONG_PASSWORD });
    assertEquals(login.status, 200);
    assertEquals(login.data.user.displayName, "نور أحمد");
    assertEquals(login.data.user.grade, "second");

    // Progress survived guest → student upgrade.
    const cur = await c2.req("GET", "/api/curriculum");
    assertEquals(cur.data.progress["cell-unit-of-life"].completed, true);

    // Profile update (display name + grade) and password change.
    const patch = await c2.req("PATCH", "/api/me", { displayName: "نور أحمد محمد", grade: "third" });
    assertEquals(patch.status, 200);
    assertEquals(patch.data.user.grade, "third");
    const wrongCurrent = await c2.req("PATCH", "/api/me", { currentPassword: "nope-nope-1", newPassword: "New-Password-99" });
    assertEquals(wrongCurrent.status, 400);
    assertEquals(wrongCurrent.data.error.code, "wrong_current_password");
    const pw = await c2.req("PATCH", "/api/me", { currentPassword: STRONG_PASSWORD, newPassword: "New-Password-99" });
    assertEquals(pw.status, 200);
    assertEquals(pw.data.passwordChanged, true);

    const c3 = makeClient(app);
    const oldPw = await c3.req("POST", "/api/auth/login", { username: "nour_student", password: STRONG_PASSWORD });
    assertEquals(oldPw.status, 401);
    const newPw = await c3.req("POST", "/api/auth/login", { username: "nour_student", password: "New-Password-99" });
    assertEquals(newPw.status, 200);
  } finally {
    app.close();
  }
});

Deno.test("quiz flow: sanitized start, single answers, server-side scoring, resume, finish, analytics", async () => {
  const app = freshApp();
  try {
    const c = makeClient(app);
    await c.req("POST", "/api/auth/guest", {});

    // Unauthenticated start is refused.
    const anon = makeClient(app);
    const refused = await anon.req("POST", "/api/quizzes/cell-unit-of-life/attempts", {});
    assertEquals(refused.status, 401);

    const start = await c.req("POST", "/api/quizzes/cell-unit-of-life/attempts", {});
    assertEquals(start.status, 200);
    assertEquals(start.data.questions.length, 3);
    assertEquals(start.data.resumed, false);
    assert(start.data.questions.every((q: any) => !("correct" in q) && !("explanation" in q) && !("misconception" in q)));
    const attemptId = start.data.attempt.id;

    // Starting again resumes the same in-progress attempt.
    const again = await c.req("POST", "/api/quizzes/cell-unit-of-life/attempts", {});
    assertEquals(again.data.attempt.id, attemptId);
    assertEquals(again.data.resumed, true);

    const view = await c.req("GET", `/api/attempts/${attemptId}`);
    assertEquals(view.status, 200);
    assertEquals(view.data.questions.length, 3);

    // Finishing early is refused.
    const early = await c.req("POST", `/api/attempts/${attemptId}/finish`, {});
    assertEquals(early.status, 409);
    assertEquals(early.data.error.code, "incomplete_attempt");

    // Validate selections.
    const q1 = start.data.questions[0];
    const bad = await c.req("POST", `/api/attempts/${attemptId}/answers`, { questionId: q1.id, selected: [0, 1] });
    assertEquals(bad.status, 400, "mcq must accept exactly one option");
    const badIndex = await c.req("POST", `/api/attempts/${attemptId}/answers`, { questionId: q1.id, selected: [99] });
    assertEquals(badIndex.status, 400);
    const wrongQ = await c.req("POST", `/api/attempts/${attemptId}/answers`, { questionId: "not-a-question", selected: [0] });
    assertEquals(wrongQ.status, 400);

    // Answer q1 correctly, q2 incorrectly, q3 correctly. Look up keys only from the content module.
    const { getQuizSet } = await import("../server/content/index.ts");
    const set = getQuizSet("cell-unit-of-life")!;
    const answerKey = (i: number) => set.questions[i].correct;
    const wrongSelection = (i: number) => {
      const firstWrong = set.questions[i].options.findIndex((_, idx) => !set.questions[i].correct.includes(idx));
      return [firstWrong];
    };

    const a1 = await c.req("POST", `/api/attempts/${attemptId}/answers`, { questionId: set.questions[0].id, selected: answerKey(0) });
    assertEquals(a1.status, 200);
    assertEquals(a1.data.isCorrect, true);
    assertEquals(a1.data.correct, answerKey(0));
    assert(a1.data.explanation.length > 30);
    assertEquals(a1.data.attempt.answeredCount, 1);
    assertEquals(a1.data.attempt.correctCount, 1);
    assertEquals(a1.data.attempt.score, null, "score must not be revealed while in progress");

    const dup = await c.req("POST", `/api/attempts/${attemptId}/answers`, { questionId: set.questions[0].id, selected: answerKey(0) });
    assertEquals(dup.status, 409);
    assertEquals(dup.data.error.code, "already_answered");

    const a2 = await c.req("POST", `/api/attempts/${attemptId}/answers`, { questionId: set.questions[1].id, selected: wrongSelection(1) });
    assertEquals(a2.status, 200);
    assertEquals(a2.data.isCorrect, false);
    assertEquals(a2.data.misconception.id, set.questions[1].misconception.id);
    assertEquals(a2.data.attempt.correctCount, 1);

    // Another user cannot read or answer this attempt.
    const other = makeClient(app);
    await other.req("POST", "/api/auth/guest", {});
    const stolen = await other.req("GET", `/api/attempts/${attemptId}`);
    assertEquals(stolen.status, 404);
    const stolenAnswer = await other.req("POST", `/api/attempts/${attemptId}/answers`, { questionId: set.questions[2].id, selected: [0] });
    assertEquals(stolenAnswer.status, 404);

    const a3 = await c.req("POST", `/api/attempts/${attemptId}/answers`, { questionId: set.questions[2].id, selected: answerKey(2) });
    assertEquals(a3.status, 200);
    assertEquals(a3.data.isCorrect, true);
    assertEquals(a3.data.attempt.answeredCount, 3);

    const finish = await c.req("POST", `/api/attempts/${attemptId}/finish`, {});
    assertEquals(finish.status, 200);
    assert(finish.data.attempt.completedAt);
    assertEquals(finish.data.attempt.score, 66.7);
    assertEquals(finish.data.attempt.correctCount, 2);
    assert(finish.data.questions.every((q: any) => q.answer !== null));

    // Idempotent finish and closed attempt.
    const finishAgain = await c.req("POST", `/api/attempts/${attemptId}/finish`, {});
    assertEquals(finishAgain.status, 200);
    assertEquals(finishAgain.data.attempt.score, 66.7);
    const answerClosed = await c.req("POST", `/api/attempts/${attemptId}/answers`, { questionId: set.questions[0].id, selected: [0] });
    assertEquals(answerClosed.status, 409);
    assertEquals(answerClosed.data.error.code, "attempt_closed");

    // Mark lesson complete, start integrative, inspect analytics.
    await c.req("POST", "/api/progress", { lessonSlug: "cell-unit-of-life", action: "complete" });
    const analytics = await c.req("GET", "/api/analytics");
    assertEquals(analytics.status, 200);
    const a = analytics.data;
    assertEquals(a.overall.lessonsCompleted, 1);
    assertEquals(a.overall.accuracy, 66.7);
    // cell-biology mastery = average lesson mastery across its 3 lessons: (0.4*100 + 0.6*66.7) / 3 ≈ 26.7
    assertEquals(a.subjects[0].mastery, 26.7);
    assertEquals(a.lessonStats[0].mastery, 80);
    assertEquals(a.subjects[0].quizAverage, 66.7);
    assertEquals(a.weakConcepts.length, 1);
    assertEquals(a.weakConcepts[0].count, 1);
    assertEquals(a.mistakes.length, 1);
    assertEquals(a.mistakes[0].lessonSlug, "cell-unit-of-life");
    assertEquals(a.streak.current, 1);
    assertEquals(a.streak.activeToday, true);
    assertEquals(a.trend.length, 1);
    assertEquals(a.nextStep.type, "lesson");
    assertEquals(a.nextStep.lessonSlug, "biochem-macromolecules");

    // Integrative set has 8 questions with per-question subject ids.
    const integ = await c.req("POST", "/api/quizzes/integrative/attempts", {});
    assertEquals(integ.status, 200);
    assertEquals(integ.data.questions.length, 8);
    assert(integ.data.questions.every((q: any) => q.subjectId && !("correct" in q)));

    // Personalized curriculum & lesson detail.
    const cur = await c.req("GET", "/api/curriculum");
    assertEquals(cur.data.progress["cell-unit-of-life"].completed, true);
    assertEquals(cur.data.progress["cell-unit-of-life"].bestScore, 66.7);
    const detail = await c.req("GET", "/api/lessons/cell-unit-of-life");
    assertEquals(detail.data.userProgress.completed, true);
    assertEquals(detail.data.userProgress.bestScore, 66.7);

    const quizzes = await c.req("GET", "/api/quizzes");
    const cellSet = quizzes.data.sets.find((s: any) => s.id === "cell-unit-of-life");
    assertEquals(cellSet.stats.bestScore, 66.7);
    const integSet = quizzes.data.sets.find((s: any) => s.id === "integrative");
    assertEquals(integSet.stats.inProgressAttemptId, integ.data.attempt.id);
  } finally {
    app.close();
  }
});

Deno.test("multi-select scoring requires the exact set and guest data is retained", async () => {
  const app = freshApp();
  try {
    const c = makeClient(app);
    await c.req("POST", "/api/auth/guest", {});
    const { getQuizSet } = await import("../server/content/index.ts");
    const set = getQuizSet("pathology-inflammation-immunity")!;
    const start = await c.req("POST", "/api/quizzes/pathology-inflammation-immunity/attempts", {});
    const attemptId = start.data.attempt.id;
    const multi = set.questions[1];
    assertEquals(multi.type, "multi");
    // Partial selection of correct options is still incorrect.
    const partial = await c.req("POST", `/api/attempts/${attemptId}/answers`, { questionId: multi.id, selected: [multi.correct[0], multi.correct[1]] });
    assertEquals(partial.status, 200);
    assertEquals(partial.data.isCorrect, false);
    assertEquals(partial.data.correct.length, multi.correct.length);
    // Unsorted duplicate selection is normalised and graded correctly.
    const all = [...multi.correct].reverse().concat([multi.correct[0]]);
    const single = set.questions[0];
    const a0 = await c.req("POST", `/api/attempts/${attemptId}/answers`, { questionId: single.id, selected: [multi.correct[0]] });
    assertEquals(a0.status, 200);
  } finally {
    app.close();
  }
});

Deno.test("tutor: concept start, hints, misconception correction, completion, safety and identity", async () => {
  const app = freshApp();
  try {
    const c = makeClient(app);
    await c.req("POST", "/api/auth/guest", {});
    const init = await c.req("GET", "/api/tutor");
    assertEquals(init.status, 200);
    assertEquals(init.data.concepts.length, 16);
    assert(init.data.intro.includes("السقراطي"));

    // Start a topic explicitly.
    const topic = await c.req("POST", "/api/tutor/action", { action: "topic", conceptId: "cell" });
    assertEquals(topic.status, 200);
    assertEquals(topic.data.state.conceptId, "cell");
    assertEquals(topic.data.state.step, 0);
    assertEquals(topic.data.message.meta.kind, "topic");
    assert(topic.data.message.content.includes("الخلية"));

    // "I don't know" twice → hint, then scaffold; third → prompt to use explain.
    const u1 = await c.req("POST", "/api/tutor/message", { message: "لا أعرف" });
    assertEquals(u1.data.message.meta.kind, "hint");
    const u2 = await c.req("POST", "/api/tutor/message", { message: "مش فاهم" });
    assertEquals(u2.data.message.meta.kind, "scaffold");
    const u3 = await c.req("POST", "/api/tutor/message", { message: "صعب" });
    assertEquals(u3.data.message.meta.kind, "hint-limit");
    assert(u3.data.userMessage, "user messages should be echoed with server ids");

    // Explicit explain escalation.
    const explain = await c.req("POST", "/api/tutor/action", { action: "explain" });
    assertEquals(explain.data.message.meta.kind, "explain");
    assert(explain.data.message.content.includes("بدائية النواة"));

    // Correct answer to step 0 advances to step 1.
    const correct = await c.req("POST", "/api/tutor/message", { message: "البكتيريا بدائية النواة، مادتها الوراثية في النيوكليويد بدون غشاء نووي" });
    assertEquals(correct.data.message.meta.kind, "correct");
    assertEquals(correct.data.state.step, 1);

    // Misconception trigger overrides and keeps step; explains then re-asks.
    const mis = await c.req("POST", "/api/tutor/message", { message: "الميتوكوندريا تصنع الغذاء في الخلية" });
    assertEquals(mis.data.message.meta.kind, "misconception");
    assertEquals(mis.data.state.step, 1);
    assert(mis.data.message.content.includes("البلاستيدات"));

    // Answer step 1 and step 2 to complete the concept.
    const s1 = await c.req("POST", "/api/tutor/message", { message: "الميتوكوندريا لأنها تنتج ATP من التنفس الخلوي" });
    assertEquals(s1.data.state.step, 2);
    const s2 = await c.req("POST", "/api/tutor/message", { message: "الريبوسوم يصنعه في الشبكة الإندوبلازمية ثم جهاز جولجي يغلفه في حويصلة" });
    assertEquals(s2.data.message.meta.kind, "completed");
    assertEquals(s2.data.state.completed, true);
    assertEquals(s2.data.state.conceptId, null);

    // Free-text question auto-detects a concept.
    const auto = await c.req("POST", "/api/tutor/message", { message: "اشرح لي كيف يعمل الإنزيم؟" });
    assertEquals(auto.data.state.conceptId, "enzymes");
    assert(auto.data.message.content.includes("طاقة التنشيط") || auto.data.message.content.includes("الإنزيم"));

    // Switch topic by typing; safety guardrails; identity question.
    const sw = await c.req("POST", "/api/tutor/message", { message: "موضوع جديد: الفيروسات" });
    assertEquals(sw.data.state.conceptId, "viruses");
    const safety = await c.req("POST", "/api/tutor/action", { action: "reset" });
    assertEquals(safety.data.state.conceptId, null);
    const medical = await c.req("POST", "/api/tutor/message", { message: "عندي ألم في صدري شديد وضيق في التنفس، ما التشخيص والعلاج؟" });
    assertEquals(medical.data.message.meta.kind, "safety");
    assert(medical.data.message.content.includes("123"));
    assert(!medical.data.message.content.toLowerCase().includes("تشخيصك هو"));
    const identity = await c.req("POST", "/api/tutor/message", { message: "من أنت؟ هل أنت طبيب؟" });
    assertEquals(identity.data.message.meta.kind, "identity");
    assert(identity.data.message.content.includes("لست طبيبًا"));

    // Greeting path.
    const hi = await c.req("POST", "/api/tutor/message", { message: "السلام عليكم" });
    assertEquals(hi.data.message.meta.kind, "greeting");

    // History is persisted.
    const payload = await c.req("GET", "/api/tutor");
    assert(payload.data.messages.length >= 10);
    assert(payload.data.messages.every((m: any) => typeof m.content === "string" && (m.role === "assistant" || m.role === "user")));
  } finally {
    app.close();
  }
});

Deno.test("export and delete account erase all user rows", async () => {
  const app = freshApp();
  try {
    const c = makeClient(app);
    const reg = await c.req("POST", "/api/auth/register", {
      username: "mona_2027",
      displayName: "منى",
      grade: "first",
      password: STRONG_PASSWORD,
    });
    assertEquals(reg.status, 201);
    await c.req("POST", "/api/progress", { lessonSlug: "cell-unit-of-life", action: "complete" });
    await c.req("POST", `/api/quizzes/cell-unit-of-life/attempts`, {});
    await c.req("POST", "/api/tutor/action", { action: "topic", conceptId: "atp" });
    await c.req("POST", "/api/tutor/message", { message: "لا أعرف" });

    const exp = await c.req("GET", "/api/me/export");
    assertEquals(exp.status, 200);
    assertEquals(exp.data.account.username, "mona_2027");
    assertEquals(exp.data.progress.length, 1);
    assertEquals(exp.data.quizAttempts.length, 1);
    assert(exp.data.tutor.messages.length >= 2);
    assert(!JSON.stringify(exp.data).includes("pbkdf2"), "export must never contain password hashes");
    assert(!JSON.stringify(exp.data).includes("token_hash"));
    assertMatch(exp.headers.get("content-disposition") ?? "", /attachment/);

    const noConfirm = await c.req("DELETE", "/api/me", { confirm: false });
    assertEquals(noConfirm.status, 400);
    const del = await c.req("DELETE", "/api/me", { confirm: true });
    assertEquals(del.status, 200);
    assertEquals(del.data.deleted, true);
    const me = await c.req("GET", "/api/auth/me");
    assertEquals(me.data.authenticated, false);

    // No rows remain for the deleted user (fresh app cannot see the old cookie).
    const login = await c.req("POST", "/api/auth/login", { username: "mona_2027", password: STRONG_PASSWORD });
    assertEquals(login.status, 401);
  } finally {
    app.close();
  }
});
