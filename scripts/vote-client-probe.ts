// Browser-only smoke helper, imported through Vite by smoke-votes.mjs.
import { ConvexReactClient } from "convex/react";
import { api } from "../convex/_generated/api";
import { optimisticVote } from "../src/optimisticVote";
import type { Id } from "../convex/_generated/dataModel";
export async function probe(
  url: string,
  code: string,
  questionId: Id<"questions">,
  voterId: string,
) {
  const client = new ConvexReactClient(url);
  const watch = client.watchQuery(api.questions.list, {
    code,
    voterId,
    status: "unanswered",
    paginationOpts: { numItems: 100, cursor: null },
  });
  const samples: number[] = [];
  let unsubscribe = () => {};
  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error("Query timeout")),
        10000,
      );
      unsubscribe = watch.onUpdate(() => {
        const count = watch
          .localQueryResult()
          ?.page.find((q) => q._id === questionId)?.voteCount;
        if (count !== undefined) {
          samples.push(count);
          clearTimeout(timeout);
          resolve();
        }
      });
    });
    const before = samples[samples.length - 1];
    let rejected = false;
    try {
      // Extra field intentionally fails server validation after the real client's
      // optimistic layer applies. No application-only rollback mock is used.
      await client.mutation(
        api.questions.toggleVote,
        { code, questionId, voterId, unexpected: true } as never,
        { optimisticUpdate: optimisticVote },
      );
    } catch {
      rejected = true;
    }
    const after = watch
      .localQueryResult()
      ?.page.find((q) => q._id === questionId)?.voteCount;
    return { rejected, before, after, samples };
  } finally {
    unsubscribe();
    await client.close();
  }
}
