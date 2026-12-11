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
