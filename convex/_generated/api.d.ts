/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as buildLog from "../buildLog.js";
import type * as lib_createTalk from "../lib/createTalk.js";
import type * as lib_qa from "../lib/qa.js";
import type * as lib_qaValidators from "../lib/qaValidators.js";
import type * as lib_speaker from "../lib/speaker.js";
import type * as questions from "../questions.js";
import type * as sample from "../sample.js";
import type * as talks from "../talks.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  buildLog: typeof buildLog;
  "lib/createTalk": typeof lib_createTalk;
  "lib/qa": typeof lib_qa;
  "lib/qaValidators": typeof lib_qaValidators;
  "lib/speaker": typeof lib_speaker;
  questions: typeof questions;
  sample: typeof sample;
  talks: typeof talks;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  staticHosting: import("@convex-dev/static-hosting/_generated/component.js").ComponentApi<"staticHosting">;
  auth: import("@convex-dev/auth/_generated/component.js").ComponentApi<"auth">;
  authPassword: import("@convex-dev/auth/components/password/_generated/component.js").ComponentApi<"authPassword">;
  authUsername: import("@convex-dev/auth/components/username/_generated/component.js").ComponentApi<"authUsername">;
  buildLog: import("../components/buildLog/_generated/component.js").ComponentApi<"buildLog">;
};
