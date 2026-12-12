import { useRef, useState } from "react";
import { useMutation, usePaginatedQuery } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "../convex/_generated/api";
import { ClosingTime } from "./ClosingTime";
import { AudienceBoundary } from "./Audience";

type Question = (typeof api.questions.list)["_returnType"]["page"][number];
type Moderate = (
  id: Question["_id"],
  status: "answered" | "hidden",
) => Promise<unknown>;

export function SpeakerAction({
  label,
  action,
  onSaved,
}: {
  label: string;
  action: () => Promise<unknown>;
  onSaved?: () => void;
}) {
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="speaker-action">
      <button
        className="action"
        aria-disabled={pending}
        onClick={() => {
          if (busy.current) return;
          busy.current = true;
          setPending(true);
          setError("");
          void Promise.resolve()
            .then(action)
            .then(onSaved)
            .catch((err: unknown) => {
              setError(
                err instanceof ConvexError
                  ? String(err.data)
                  : "Couldn’t save this change. Please try again.",
              );
            })
            .finally(() => {
              busy.current = false;
              setPending(false);
            });
        }}
      >
        {label}
      </button>
      {pending && <span role="status">Saving…</span>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

export function SpeakerQuestions({
  questions,
  status,
  loadMore,
  moderate,
  answered = false,
}: {
  questions: Question[];
  status: string;
  loadMore: () => void;
  moderate: Moderate;
  answered?: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [feedback, setFeedback] = useState("");
  const ranked = [...questions].sort(
    (a, b) =>
      b.voteCount - a.voteCount ||
      b._creationTime - a._creationTime ||
      b._id.localeCompare(a._id),
  );
  const saved = (message: string) => {
    setFeedback(message);
    heading.current?.focus();
  };
  return (
    <section className="speaker-questions">
      <h2 ref={heading} tabIndex={-1}>
        {answered ? "Answered questions" : "Questions from the room"}
      </h2>
      <p role="status">{feedback}</p>
      {status === "LoadingFirstPage" ? (
        <p role="status">Loading questions…</p>
      ) : !ranked.length ? (
        <p>
          {answered
            ? "No answered questions yet."
            : "No unanswered questions. Share the join code with your audience."}
        </p>
      ) : (
        <ol className={`questions${answered ? "" : " speaker-ranked"}`}>
          {ranked.map((q, index) => (
            <li key={q._id}>
              {!answered && index === 0 && (
                <p className="eyebrow">Top question</p>
              )}
              <p className="question-body">{q.body}</p>
              <p className={answered ? "mark" : "soft"}>
                {answered ? "Answered · " : ""}
                {q.voteCount} votes
              </p>
              <div className="speaker-controls">
                {!answered && (
                  <SpeakerAction
                    label="Mark answered"
                    action={() => moderate(q._id, "answered")}
                    onSaved={() => saved("Question marked answered.")}
                  />
                )}
                <SpeakerAction
                  label="Hide"
                  action={() => moderate(q._id, "hidden")}
                  onSaved={() => saved("Question hidden from the audience.")}
                />
              </div>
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
    </section>
  );
}
function LiveSpeakerQuestions({
  code,
  answered = false,
}: {
  code: string;
  answered?: boolean;
}) {
  const { results, status, loadMore } = usePaginatedQuery(
    api.questions.list,
    { code, status: answered ? "answered" : "unanswered" },
    { initialNumItems: 20 },
  );
  const setStatus = useMutation(api.questions.setStatus);
  return (
    <SpeakerQuestions
      questions={results}
      status={status}
      loadMore={() => loadMore(20)}
      answered={answered}
      moderate={(questionId, next) =>
        setStatus({ code, questionId, status: next })
      }
    />
  );
}
export function IntakeControl({
  open,
  setIntake,
}: {
  open: boolean;
  setIntake: (open: boolean) => Promise<unknown>;
}) {
  return (
    <div className="intake-control">
      <p role="status">
        {open ? "Questions open" : "Questions closed"}. Voting stays open.
      </p>
      <SpeakerAction
        label={open ? "Close questions" : "Open questions"}
        action={() => setIntake(!open)}
      />
    </div>
  );
}
export function Speaker({
  code,
  open,
  closesAt,
}: {
  code: string;
  open: boolean;
  closesAt?: number;
}) {
  const setClosingTime = useMutation(api.talks.setClosingTime);
  const setIntake = useMutation(api.talks.setIntake);
  return (
    <>
      <IntakeControl
        open={open}
        setIntake={(next) => setIntake({ code, open: next })}
      />
      <ClosingTime
        open={open}
        closesAt={closesAt}
        save={(time) => setClosingTime({ code, closesAt: time })}
      />
      <AudienceBoundary>
        <LiveSpeakerQuestions code={code} />
      </AudienceBoundary>
      <details>
        <summary>Answered</summary>
        <AudienceBoundary>
          <LiveSpeakerQuestions code={code} answered />
        </AudienceBoundary>
      </details>
    </>
  );
}
