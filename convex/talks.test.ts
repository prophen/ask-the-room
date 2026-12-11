/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, expect, test, vi } from "vitest";
import { registerCore, sessionIdentity } from "@convex-dev/auth/test";
import schema from "./schema";
import { api, components, internal } from "./_generated/api";
import { insertTalk } from "./lib/createTalk";
const modules = import.meta.glob([
  "./**/*.ts",
  "!./components/**",
  "!./**/*.test.ts",
]);
afterEach(() => vi.unstubAllEnvs());
async function setup() {
  vi.stubEnv("CONVEX_CLOUD_URL", "https://test.convex.cloud");
  const t = convexTest(schema, modules);
  registerCore(t);
  const userId = await t.mutation(internal.users.createUser, {
    method: { name: "usernamePassword", profile: {} },
  });
  const tokens = await t.mutation(
    components.auth.public._internal_dangerous_signIn,
    {
      userId,
      claims: { method: "usernamePassword", profile: {} },
      componentPath: "authPassword",
      accessTokenTtlSeconds: 60,
      refreshInactivityTimeoutSeconds: 3600,
      sessionMaxLifetimeSeconds: 3600,
    },
  );
  return {
    t,
    userId,
    tokens,
    speaker: t.withIdentity(sessionIdentity(tokens)),
  };
}
test("creation requires an active session, derives ownership, and redacts public fields", async () => {
  const { t, speaker, userId, tokens } = await setup();
  await expect(t.mutation(api.talks.create, { title: "Talk" })).rejects.toThrow(
    "Sign in",
  );
  const code = await speaker.mutation(api.talks.create, {
    title: "  My talk  ",
  });
  expect(code).toMatch(/^[A-Z0-9]{6}$/);
  expect(await speaker.query(api.users.viewer, {})).toEqual({
    id: userId,
    owner: false,
  });
  expect(await speaker.query(api.talks.getByCode, { code })).toEqual({
    code,
    title: "My talk",
    intakeOpen: true,
    isSpeaker: true,
  });
  expect(
    await t.query(api.talks.getByCode, { code: ` ${code.toLowerCase()} ` }),
  ).toEqual({ code, title: "My talk", intakeOpen: true, isSpeaker: false });
  const other = await t.run((ctx) => ctx.db.insert("users", { owner: false }));
  await expect(
    speaker.mutation(api.talks.create, {
      title: "Forged",
      speakerId: other,
    } as never),
  ).rejects.toThrow();
  await speaker.mutation(api.auth.signOut, {
    refreshToken: tokens.refreshToken,
  });
  await expect(
    speaker.mutation(api.talks.create, { title: "After sign-out" }),
  ).rejects.toThrow("Sign in");
});
test("invalid titles and codes are handled without creating talks", async () => {
  const { t, speaker } = await setup();
  for (const title of ["", "   ", "x".repeat(121)])
    await expect(speaker.mutation(api.talks.create, { title })).rejects.toThrow(
      "1–120",
    );
  for (const code of ["!", "ABC123"])
    expect(await t.query(api.talks.getByCode, { code })).toBeNull();
  expect(await t.run((ctx) => ctx.db.query("talks").take(1))).toEqual([]);
  await expect(
    speaker.mutation(api.talks.create, { title: "x".repeat(120) }),
  ).resolves.toMatch(/^[A-Z0-9]{6}$/);
});
test("code collisions retry inside the transaction and exhaustion writes nothing", async () => {
  const { t, userId } = await setup();
  await t.run((ctx) => insertTalk(ctx, userId, "First", () => "ABC123"));
  const candidate = vi
    .fn()
    .mockReturnValueOnce("ABC123")
    .mockReturnValue("DEF456");
  expect(
    await t.run((ctx) => insertTalk(ctx, userId, "Second", candidate)),
  ).toBe("DEF456");
  expect(candidate).toHaveBeenCalledTimes(2);
  const exhausted = vi.fn(() => "ABC123");
  await expect(
    t.run((ctx) => insertTalk(ctx, userId, "Failed", exhausted)),
  ).rejects.toThrow("reserve a join code");
  expect(exhausted).toHaveBeenCalledTimes(10);
  expect(
    (await t.run((ctx) => ctx.db.query("talks").take(3))).map(
      (talk) => talk.title,
    ),
  ).toEqual(["First", "Second"]);
});

test("moderation and intake enforce active session and specific talk ownership", async () => {
  const { t, speaker, tokens } = await setup();
  const code = await speaker.mutation(api.talks.create, { title: "Owned" });
  const questionId = await t.mutation(api.questions.ask, {
    code,
    authorId: "browser_identity_123",
    body: "Question",
  });
  const otherId = await t.run((ctx) => ctx.db.insert("users", { owner: true }));
  const otherTokens = await t.mutation(
    components.auth.public._internal_dangerous_signIn,
    {
      userId: otherId,
      claims: { method: "usernamePassword", profile: {} },
      componentPath: "authPassword",
      accessTokenTtlSeconds: 60,
      refreshInactivityTimeoutSeconds: 3600,
      sessionMaxLifetimeSeconds: 3600,
    },
  );
  const other = t.withIdentity(sessionIdentity(otherTokens));
  const otherCode = await other.mutation(api.talks.create, { title: "Other" });
  const otherQuestion = await t.mutation(api.questions.ask, {
    code: otherCode,
    authorId: "browser_identity_123",
    body: "Other question",
  });
  for (const denied of [
    t,
    other,
    t.withIdentity({ subject: "browser_identity_123" }),
  ]) {
    await expect(
      denied.mutation(api.talks.setIntake, { code, open: false }),
    ).rejects.toThrow();
    for (const status of ["answered", "hidden"] as const)
      await expect(
        denied.mutation(api.questions.setStatus, { code, questionId, status }),
      ).rejects.toThrow();
  }
  await expect(
    speaker.mutation(api.questions.setStatus, {
      code,
      questionId: otherQuestion,
      status: "hidden",
    }),
  ).rejects.toThrow("unavailable");
  await expect(
    speaker.mutation(api.questions.setStatus, {
      code: otherCode,
      questionId: otherQuestion,
      status: "answered",
    }),
  ).rejects.toThrow("Only");
  await expect(
    speaker.mutation(api.talks.setIntake, {
      code,
      open: false,
      speakerId: otherId,
    } as never),
  ).rejects.toThrow();
  expect((await t.query(api.talks.getByCode, { code }))?.intakeOpen).toBe(true);
  await speaker.mutation(api.auth.signOut, {
    refreshToken: tokens.refreshToken,
  });
  await expect(
    speaker.mutation(api.talks.setIntake, { code, open: false }),
  ).rejects.toThrow("Sign in");
  await expect(
    speaker.mutation(api.questions.setStatus, {
      code,
      questionId,
      status: "hidden",
    }),
  ).rejects.toThrow("Sign in");
  expect(
    (await t.run((ctx) => ctx.db.get("questions", questionId)))?.status,
  ).toBe("unanswered");
});

test("answer/hide update public lists, preserve votes, and closure blocks only asking", async () => {
  const { t, speaker } = await setup();
  const code = await speaker.mutation(api.talks.create, { title: "Moderate" });
  const voterId = "browser_identity_123";
  const questionId = await t.mutation(api.questions.ask, {
    code,
    authorId: voterId,
    body: "Question",
  });
  const list = (status: "unanswered" | "answered") =>
    t.query(api.questions.list, {
      code,
      status,
      paginationOpts: { numItems: 10, cursor: null },
    });
  await speaker.mutation(api.talks.setIntake, {
    code: ` ${code.toLowerCase()} `,
    open: false,
  });
  await expect(
    t.mutation(api.questions.ask, { code, authorId: voterId, body: "Closed" }),
  ).rejects.toThrow("closed");
  await t.mutation(api.questions.toggleVote, { code, questionId, voterId });
  await speaker.mutation(api.questions.setStatus, {
    code,
    questionId,
    status: "answered",
  });
  await speaker.mutation(api.questions.setStatus, {
    code,
    questionId,
    status: "answered",
  });
  expect((await list("unanswered")).page).toHaveLength(0);
  expect((await list("answered")).page[0].voteCount).toBe(1);
  await t.mutation(api.questions.toggleVote, { code, questionId, voterId });
  await speaker.mutation(api.questions.setStatus, {
    code,
    questionId,
    status: "hidden",
  });
  expect((await list("answered")).page).toHaveLength(0);
  await expect(
    t.mutation(api.questions.toggleVote, { code, questionId, voterId }),
  ).rejects.toThrow("unavailable");
  await expect(
    speaker.mutation(api.questions.setStatus, {
      code,
      questionId,
      status: "answered",
    }),
  ).rejects.toThrow("hidden");
  await speaker.mutation(api.questions.setStatus, {
    code,
    questionId,
    status: "hidden",
  });
  await speaker.mutation(api.talks.setIntake, { code, open: true });
  await expect(
    t.mutation(api.questions.ask, {
      code,
      authorId: voterId,
      body: "Reopened",
    }),
  ).resolves.toBeTruthy();
  await t.run((ctx) => ctx.db.delete("questions", questionId));
  await expect(
    speaker.mutation(api.questions.setStatus, {
      code,
      questionId,
      status: "hidden",
    }),
  ).rejects.toThrow("unavailable");
});
