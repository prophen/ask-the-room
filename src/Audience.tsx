import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { useMutation, usePaginatedQuery } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "../convex/_generated/api";
import { normalizeJoinCode } from "../convex/lib/qa";
import { optimisticVote } from "./optimisticVote";
import { audienceIdentity, audienceStorageKey } from "./audienceIdentity";

export function JoinForm({
  navigate = (path) => window.location.assign(path),
}: {
  navigate?: (path: string) => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      className="talk-form"
      onSubmit={(e) => {
        e.preventDefault();
        try {
          navigate(`/t/${normalizeJoinCode(code)}`);
        } catch {
          setError("Enter the six letters or numbers shown by your speaker.");
        }
      }}
    >
      <label htmlFor="join-code">Join code</label>
      <input
        id="join-code"
        value={code}
        onChange={(e) => {
          setCode(e.target.value);
          setError("");
        }}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "join-error" : undefined}
      />
      <button className="action">Join talk</button>
      {error && (
        <p id="join-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
export class AudienceBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="note" role="alert">
        <h2>Questions couldn’t load</h2>
        <p>Check your connection and try again.</p>
        <button
          className="action"
          onClick={() => this.setState({ failed: false })}
        >
          Try again
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
export function AskForm({
  open,
  submit,
  getIdentity = audienceIdentity,
}: {
  open: boolean;
  submit: (body: string, authorId: string) => Promise<unknown>;
  getIdentity?: () => string | Promise<string>;
}) {
  const [identity, setIdentity] = useState<string | null | undefined>(
    undefined,
  );
  useEffect(() => {
    let active = true;
    void Promise.resolve()
      .then(getIdentity)
      .then(
        (id) => {
          if (active) setIdentity(id);
        },
        () => {
          if (active) setIdentity(null);
        },
      );
    return () => {
      active = false;
    };
  }, [getIdentity]);
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [previousOpen, setPreviousOpen] = useState(open);
  if (previousOpen !== open) {
    setPreviousOpen(open);
    setFeedback("");
    setError("");
  }
  const busy = useRef(false);
  return (
    <form
      className="talk-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (
          busy.current ||
          !open ||
          !identity ||
          !body.trim() ||
          body.length > 280
        )
          return;
        busy.current = true;
        setPending(true);
        setError("");
        setFeedback("");
        void Promise.resolve()
          .then(getIdentity)
          .then((currentIdentity) => submit(body, currentIdentity))
          .then(() => {
            setBody("");
            setFeedback("Question sent.");
          })
          .catch((err: unknown) => {
            setError(
              err instanceof ConvexError
                ? String(err.data)
                : "Couldn’t send your question. Your draft is still here; please try again.",
            );
          })
          .finally(() => {
            busy.current = false;
            setPending(false);
          });
      }}
    >
      {!open && (
        <p role="status">
          Questions are closed. You can still read and vote on the room’s
          questions.
        </p>
      )}
      {identity === undefined && (
        <p role="status">Preparing your browser identity…</p>
      )}
      {identity === null && (
        <p role="alert">
          Browser storage is unavailable. Enable local storage and reload to ask
          a question. You can still read questions.
        </p>
      )}
      <label htmlFor="question-body">Your question</label>
      <textarea
        id="question-body"
        rows={3}
        maxLength={280}
        value={body}
        readOnly={pending}
        aria-describedby="question-help question-feedback"
        onChange={(e) => {
          setBody(e.target.value);
          setFeedback("");
          setError("");
        }}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          }
        }}
      />
      <p id="question-help" className="soft">
        {body.length}/280 characters. Ctrl or ⌘ + Enter to send.
      </p>
      <button
        className="action"
        disabled={
          pending || !open || !identity || !body.trim() || body.length > 280
        }
      >
        {pending ? "Sending…" : "Ask question"}
      </button>
      {error && <p role="alert">{error}</p>}
      <p
        id="question-feedback"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {open
          ? feedback
          : body.trim()
            ? "Your draft has not been sent. Questions are closed."
            : "Questions are closed. New questions cannot be sent."}
      </p>
    </form>
  );
}
type Question = (typeof api.questions.list)["_returnType"]["page"][number];
export function QuestionList({
  questions,
  status,
  loadMore,
  answered = false,
  vote,
}: {
  vote?: (id: Question["_id"]) => Promise<unknown>;
  questions: Question[];
  status: string;
  loadMore: () => void;
  answered?: boolean;
}) {
  return (
    <>
      {status === "LoadingFirstPage" ? (
        <p role="status">Loading questions…</p>
      ) : questions.length === 0 ? (
        <p>
          {answered
            ? "No answered questions yet."
            : "No questions yet. Ask the first one."}
        </p>
      ) : (
        <ol className="questions">
          {[...questions]
            .sort(
              (a, b) =>
                b.voteCount - a.voteCount ||
                b._creationTime - a._creationTime ||
                b._id.localeCompare(a._id),
            )
            .map((question) => (
              <li key={question._id}>
                <p className="question-body">{question.body}</p>
                {vote && (
                  <VoteButton
                    question={question}
                    vote={() => vote(question._id)}
                  />
                )}
                <p className={answered ? "mark" : "soft"}>
                  {answered ? "Answered · " : ""}
                  {question.voteCount} votes
                </p>
              </li>
            ))}
        </ol>
      )}
      {(status === "CanLoadMore" || status === "LoadingMore") && (
        <button
          className="action"
          disabled={status === "LoadingMore"}
          onClick={loadMore}
        >
          {status === "LoadingMore" ? "Loading…" : "Load more questions"}
        </button>
      )}
    </>
  );
}
export function VoteButton({
  question,
  vote,
}: {
  question: Question;
  vote: () => Promise<unknown>;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  return (
    <div className="vote-control">
      <button
        className={`action ${question.hasVoted ? "voted" : ""}`}
        aria-label={`Upvote: ${question.body}`}
        aria-pressed={question.hasVoted}
        aria-disabled={pending}
        onClick={() => {
          if (busy.current) return;
          busy.current = true;
          setPending(true);
          setError("");
          void Promise.resolve()
            .then(vote)
            .catch((err: unknown) => {
              setError(
                err instanceof ConvexError
                  ? String(err.data)
                  : "Couldn’t save your vote. Check your connection or browser storage and try again.",
              );
            })
            .finally(() => {
              busy.current = false;
              setPending(false);
            });
        }}
      >
        ↑ Upvote
      </button>
      {pending && <span role="status">Saving vote…</span>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
function LiveQuestions({
  code,
  answered = false,
}: {
  code: string;
  answered?: boolean;
}) {
  const [voterId, setVoterId] = useState<string>();
  useEffect(() => {
    let active = true;
    const refresh = () => {
      void audienceIdentity().then(
        (id) => {
          if (active) setVoterId(id);
        },
        () => {
          if (active) setVoterId(undefined);
        },
      );
    };
    const storage = (e: StorageEvent) => {
      if (!e.key || e.key === audienceStorageKey) refresh();
    };
    refresh();
    window.addEventListener("storage", storage);
    return () => {
      active = false;
      window.removeEventListener("storage", storage);
    };
  }, []);
  const toggleVote = useMutation(api.questions.toggleVote).withOptimisticUpdate(
    optimisticVote,
  );
  const { results, status, loadMore } = usePaginatedQuery(
    api.questions.list,
    {
      code,
      status: answered ? "answered" : "unanswered",
      ...(voterId ? { voterId } : {}),
    },
    { initialNumItems: 20 },
  );
  return (
    <QuestionList
      vote={async (questionId) => {
        const current = await audienceIdentity();
        setVoterId(current);
        await toggleVote({ code, questionId, voterId: current });
      }}
      questions={results}
      status={status}
      loadMore={() => loadMore(20)}
      answered={answered}
    />
  );
}
export function Audience({ code, open }: { code: string; open: boolean }) {
  const ask = useMutation(api.questions.ask);
  return (
    <>
      <AskForm
        open={open}
        submit={(body, authorId) => ask({ code, body, authorId })}
      />
      <h2>Questions from the room</h2>
      <AudienceBoundary>
        <LiveQuestions code={code} />
      </AudienceBoundary>
      <details>
        <summary>Answered</summary>
        <AudienceBoundary>
          <LiveQuestions code={code} answered />
        </AudienceBoundary>
      </details>
    </>
  );
}
