import { expect, test } from "vitest";
import type { OptimisticLocalStore } from "convex/browser";
import type { Id } from "../convex/_generated/dataModel";
import { optimisticVote } from "./optimisticVote";

test("optimistic votes update loaded pages immutably, preserve cursors, and scope personal state", () => {
  const questionId = "question" as Id<"questions">;
  const question = {
    _id: questionId,
    _creationTime: 1,
    body: "Question?",
    voteCount: 2,
    hasVoted: false,
    status: "unanswered" as const,
  };
  const make = (code: string, voterId: string, cursor: string | null) => ({
    args: {
      code,
      voterId,
      status: "unanswered" as const,
      paginationOpts: { numItems: 1, cursor },
    },
    value: { page: [{ ...question }], isDone: false, continueCursor: "next" },
  });
  const queries = [
    make("ABC234", "voter-a", "second-page"),
    make(" abc234 ", "voter-b", null),
    make("OTHER1", "voter-a", null),
  ];
  const original = structuredClone(queries);
  const writes: typeof queries = [];
  const store = {
    getAllQueries: () => queries,
    setQuery: (
      _ref: unknown,
      args: (typeof queries)[number]["args"],
      value: (typeof queries)[number]["value"],
    ) => {
      writes.push({ args, value });
    },
  } as unknown as OptimisticLocalStore;
  optimisticVote(store, { code: "ABC234", questionId, voterId: "voter-a" });
  expect(queries).toEqual(original);
  expect(writes).toHaveLength(2);
  expect(writes.map((q) => q.value.page[0].voteCount)).toEqual([3, 3]);
  expect(writes.map((q) => q.value.page[0].hasVoted)).toEqual([true, false]);
  expect(writes[0].args.paginationOpts.cursor).toBe("second-page");
  expect(writes[0].value.continueCursor).toBe("next");
  writes.length = 0;
  optimisticVote(store, { code: "ABC234", questionId, voterId: "not-loaded" });
  expect(writes).toHaveLength(0);
});
