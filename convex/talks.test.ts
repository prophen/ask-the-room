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

test("scheduling rejects unauthorized, expired, invalid, and closed-talk requests", async () => {
  const { t, speaker, tokens } = await setup();
  const code = await speaker.mutation(api.talks.create, { title: "Timer" });
  const time = Date.now() + 60_000;
  await expect(
    t.mutation(api.talks.setClosingTime, { code, closesAt: time }),
  ).rejects.toThrow();
  const otherId = await t.run((ctx) => ctx.db.insert("users", { owner: true }));
  await t.run((ctx) =>
    ctx.db.insert("talks", {
      code: "OTHER1",
      title: "Other",
      speakerId: otherId,
      intakeOpen: true,
      createdAt: 0,
      updatedAt: 0,
    }),
  );
  await expect(
    speaker.mutation(api.talks.setClosingTime, {
      code: "OTHER1",
      closesAt: time,
    }),
  ).rejects.toThrow("Only");
  for (const closesAt of [
    NaN,
    Infinity,
    Date.now() - 1,
    time + 0.5,
    Date.now() + 366 * 86400000,
  ]) {
    await expect(
      speaker.mutation(api.talks.setClosingTime, { code, closesAt }),
    ).rejects.toThrow("future");
  }
  await speaker.mutation(api.talks.setIntake, { code, open: false });
  await expect(
    speaker.mutation(api.talks.setClosingTime, { code, closesAt: time }),
  ).rejects.toThrow("Open questions");
  await speaker.mutation(api.auth.signOut, {
    refreshToken: tokens.refreshToken,
  });
  await expect(
    speaker.mutation(api.talks.setClosingTime, { code, closesAt: null }),
  ).rejects.toThrow("Sign in");
});

test("replaced, canceled, early and repeated jobs cannot override newer decisions", async () => {
  vi.useFakeTimers();
  try {
    const { t, speaker } = await setup();
    const code = await speaker.mutation(api.talks.create, { title: "Timer" });
    const read = () =>
      t.run((ctx) =>
        ctx.db
          .query("talks")
          .withIndex("by_code", (q) => q.eq("code", code))
          .unique(),
      );
    const firstTime = Date.now() + 10_000;
    await speaker.mutation(api.talks.setClosingTime, {
      code,
      closesAt: firstTime,
    });
    const first = (await read())!;
    const firstArgs = { talkId: first._id, revision: first.closureRevision! };
    await t.mutation(internal.talks.closeScheduled, firstArgs);
    expect((await read())?.intakeOpen).toBe(true);
    await speaker.mutation(api.talks.setClosingTime, {
      code,
      closesAt: firstTime + 5000,
    });
    expect(
      (
        await t.run((ctx) =>
          ctx.db.system.get("_scheduled_functions", first.closureJobId!),
        )
      )?.state.kind,
    ).toBe("canceled");
    await t.mutation(internal.talks.closeScheduled, firstArgs);
    expect((await read())?.closesAt).toBe(firstTime + 5000);
    // Cancel then reuse exactly the same timestamp: timestamp comparison alone is insufficient.
    await speaker.mutation(api.talks.setClosingTime, { code, closesAt: null });
    await speaker.mutation(api.talks.setClosingTime, {
      code,
      closesAt: firstTime,
    });
    await t.mutation(internal.talks.closeScheduled, firstArgs);
    expect((await read())?.intakeOpen).toBe(true);
    for (const open of [false, true]) {
      const stale = (await read())!;
      await speaker.mutation(api.talks.setIntake, { code, open });
      await t.mutation(internal.talks.closeScheduled, {
        talkId: stale._id,
        revision: stale.closureRevision!,
      });
      expect((await read())?.intakeOpen).toBe(open);
      expect((await read())?.closesAt).toBeUndefined();
      if (!open) {
        await speaker.mutation(api.talks.setIntake, { code, open: true });
        await speaker.mutation(api.talks.setClosingTime, {
          code,
          closesAt: firstTime,
        });
      }
    }
    await speaker.mutation(api.talks.setClosingTime, {
      code,
      closesAt: firstTime,
    });
    const current = (await read())!;
    const questionId = await t.mutation(api.questions.ask, {
      code,
      authorId: "scheduled_browser_123",
      body: "Before closure",
    });
    await vi.advanceTimersByTimeAsync(10_000);
    await t.finishInProgressScheduledFunctions();
    expect((await read())?.intakeOpen).toBe(false);
    expect((await read())?.closesAt).toBeUndefined();
    expect(
      (
        await t.run((ctx) =>
          ctx.db.system.get("_scheduled_functions", current.closureJobId!),
        )
      )?.state.kind,
    ).toBe("success");
    await t.mutation(api.questions.toggleVote, {
      code,
      questionId,
      voterId: "scheduled_browser_123",
    });
    await expect(
      t.mutation(api.questions.ask, {
        code,
        authorId: "scheduled_browser_123",
        body: "Too late",
      }),
    ).rejects.toThrow("closed");
    await speaker.mutation(api.talks.setIntake, { code, open: true });
    await t.mutation(internal.talks.closeScheduled, {
      talkId: current._id,
      revision: current.closureRevision!,
    });
    expect((await read())?.intakeOpen).toBe(true);
    const later = Date.now() + 10_000;
    await speaker.mutation(api.talks.setClosingTime, { code, closesAt: later });
    const latest = (await read())!;
    vi.setSystemTime(later + 1);
    // Both jobs are now overdue: only the revision guard can reject the old one.
    await t.mutation(internal.talks.closeScheduled, firstArgs);
    expect((await read())?.intakeOpen).toBe(true);
    expect((await read())?.closesAt).toBe(later);
    await t.mutation(internal.talks.closeScheduled, {
      talkId: latest._id,
      revision: latest.closureRevision!,
    });
    expect((await read())?.intakeOpen).toBe(false);
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    await t.run((ctx) => ctx.db.delete("talks", current._id));
    await expect(
      t.mutation(internal.talks.closeScheduled, {
        talkId: current._id,
        revision: current.closureRevision!,
      }),
    ).resolves.toBeNull();
  } finally {
    vi.useRealTimers();
  }
});
