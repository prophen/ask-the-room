/* eslint-disable */
/**
 * Generated `ComponentApi` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type { FunctionReference } from "convex/server";

/**
 * A utility for referencing a Convex component's exposed API.
 *
 * Useful when expecting a parameter like `components.myComponent`.
 * Usage:
 * ```ts
 * async function myFunction(ctx: QueryCtx, component: ComponentApi) {
 *   return ctx.runQuery(component.someFile.someQuery, { ...args });
 * }
 * ```
 */
export type ComponentApi<Name extends string | undefined = string | undefined> =
  {
    entries: {
      add: FunctionReference<
        "mutation",
        "internal",
        {
          cause:
            | "docs-gap"
            | "docs-unclear"
            | "docs-outdated"
            | "agent-ignored-docs"
            | "product-bug"
            | "missing-feature"
            | "my-prompt"
            | "tooling-or-env"
            | "other";
          docsAnswered: "yes" | "partly" | "no" | "did-not-look";
          docsConsulted: Array<string>;
          error?: string;
          evidence?: string;
          feature: string;
          phase:
            | "setup"
            | "schema"
            | "functions"
            | "auth"
            | "ui"
            | "deploy"
            | "tests";
          resolution: string;
          reviewPacket?: {
            evidence: Array<string>;
            interpretation: string;
            uncertainty: string;
            whatHappened: string;
          };
          suggestedFix?: string;
          task: string;
          timeLostMinutes?: number;
          whatTried: string;
          whoHitIt: "agent" | "me";
        },
        string,
        Name
      >;
      counts: FunctionReference<
        "query",
        "internal",
        {},
        Array<{
          cause:
            | "docs-gap"
            | "docs-unclear"
            | "docs-outdated"
            | "agent-ignored-docs"
            | "product-bug"
            | "missing-feature"
            | "my-prompt"
            | "tooling-or-env"
            | "other";
          count: number;
          reviewed: number;
        }>,
        Name
      >;
      list: FunctionReference<
        "query",
        "internal",
        {
          cause?:
            | "docs-gap"
            | "docs-unclear"
            | "docs-outdated"
            | "agent-ignored-docs"
            | "product-bug"
            | "missing-feature"
            | "my-prompt"
            | "tooling-or-env"
            | "other";
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            _creationTime: number;
            _id: string;
            at: number;
            cause:
              | "docs-gap"
              | "docs-unclear"
              | "docs-outdated"
              | "agent-ignored-docs"
              | "product-bug"
              | "missing-feature"
              | "my-prompt"
              | "tooling-or-env"
              | "other";
            docsAnswered: "yes" | "partly" | "no" | "did-not-look";
            docsConsulted: Array<string>;
            error?: string;
            evidence?: string;
            feature: string;
            phase:
              | "setup"
              | "schema"
              | "functions"
              | "auth"
              | "ui"
              | "deploy"
              | "tests";
            resolution: string;
            reviewHistoryInitialized?: boolean;
            reviewPacket?: {
              evidence: Array<string>;
              interpretation: string;
              uncertainty: string;
              whatHappened: string;
            };
            reviewResponse?: {
              at: number;
              decision: "clear-and-fair" | "explain-more" | "unresolved";
              note: string;
            };
            reviewed: boolean;
            revision?: number;
            suggestedFix?: string;
            task: string;
            timeLostMinutes?: number;
            whatTried: string;
            whoHitIt: "agent" | "me";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        },
        Name
      >;
      markReviewed: FunctionReference<
        "mutation",
        "internal",
        { id: string; reviewed: boolean },
        null,
        Name
      >;
      resolve: FunctionReference<
        "mutation",
        "internal",
        { evidence?: string; id: string; resolution: string },
        null,
        Name
      >;
      respond: FunctionReference<
        "mutation",
        "internal",
        {
          decision: "clear-and-fair" | "explain-more" | "unresolved";
          expectedRevision: number;
          id: string;
          note: string;
        },
        null,
        Name
      >;
      updateReviewPacket: FunctionReference<
        "mutation",
        "internal",
        {
          cause?:
            | "docs-gap"
            | "docs-unclear"
            | "docs-outdated"
            | "agent-ignored-docs"
            | "product-bug"
            | "missing-feature"
            | "my-prompt"
            | "tooling-or-env"
            | "other";
          id: string;
          reviewPacket: {
            evidence: Array<string>;
            interpretation: string;
            uncertainty: string;
            whatHappened: string;
          };
        },
        null,
        Name
      >;
    };
    reviewHistory: {
      list: FunctionReference<
        "query",
        "internal",
        {
          id: string;
          paginationOpts: {
            cursor: string | null;
            endCursor?: string | null;
            id?: number;
            maximumBytesRead?: number;
            maximumRowsRead?: number;
            numItems: number;
          };
        },
        {
          continueCursor: string;
          isDone: boolean;
          page: Array<{
            _creationTime: number;
            _id: string;
            entryId: string;
            evidence?: string;
            recordedAt: number;
            recoveryKey?: string;
            response: {
              at: number;
              decision: "clear-and-fair" | "explain-more" | "unresolved";
              note: string;
            };
            revision: number;
            source: "submitted" | "existing-response" | "recovered";
          }>;
          pageStatus?: "SplitRecommended" | "SplitRequired" | null;
          splitCursor?: string | null;
        },
        Name
      >;
      preserveCurrent: FunctionReference<
        "mutation",
        "internal",
        { id: string },
        null,
        Name
      >;
      recover: FunctionReference<
        "mutation",
        "internal",
        {
          evidence: string;
          id: string;
          recoveryKey: string;
          response: {
            at: number;
            decision: "clear-and-fair" | "explain-more" | "unresolved";
            note: string;
          };
          revision: number;
        },
        null,
        Name
      >;
    };
  };
