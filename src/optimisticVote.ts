import type { OptimisticLocalStore } from "convex/browser";
import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";

export function optimisticVote(
  store: OptimisticLocalStore,
  args: { code: string; questionId: Id<"questions">; voterId: string },
) {
  const queries = store.getAllQueries(api.questions.list);
  const matching = queries.filter(
    ({ args: query }) =>
      query.code.trim().toUpperCase() === args.code.trim().toUpperCase(),
  );
  const current = matching
    .filter(({ args: query }) => query.voterId === args.voterId)
    .flatMap(({ value }) => value?.page ?? [])
    .find((q) => q._id === args.questionId);
  // Identity changes can reset pagination. Wait for server state if not loaded.
  if (!current) return;
  const delta = current.hasVoted ? -1 : 1;
  for (const { args: query, value } of matching) {
    if (!value) continue;
    store.setQuery(api.questions.list, query, {
      ...value,
      page: value.page.map((q) =>
        q._id === args.questionId
          ? {
              ...q,
              voteCount: Math.max(0, q.voteCount + delta),
              hasVoted:
                query.voterId === args.voterId ? !current.hasVoted : q.hasVoted,
            }
          : q,
      ),
    });
  }
}
