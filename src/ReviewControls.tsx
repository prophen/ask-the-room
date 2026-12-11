import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
type Entry = (typeof api.buildLog.list)["_returnType"]["page"][number];
const options = [
  { value: "clear-and-fair", label: "Clear and fair" },
  { value: "explain-more", label: "Explain more" },
  { value: "unresolved", label: "Leave unresolved" },
] as const;
type Decision = (typeof options)[number]["value"];
export function ReviewControls({ entry }: { entry: Entry }) {
  const respond = useMutation(api.buildLog.respond);
  const [expectedRevision, setExpectedRevision] = useState(entry.revision ?? 0);
  const changed = expectedRevision !== (entry.revision ?? 0);
  const [decision, setDecision] = useState<Decision | "">(
    entry.reviewResponse?.decision ?? "",
  );
  const [note, setNote] = useState(entry.reviewResponse?.note ?? "");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      className="review-form"
      onSubmit={(event) => {
        void (async () => {
          event.preventDefault();
          if (!decision) return;
          setPending(true);
          setMessage("");
          setError("");
          try {
            await respond({
              id: entry._id,
              decision,
              note,
              expectedRevision,
            });
            setMessage(
              decision === "clear-and-fair"
                ? "Saved as reviewed."
                : decision === "explain-more"
                  ? "Explanation requested. This stays unreviewed; the request is saved for the next build session."
                  : "Saved as unresolved. This stays unreviewed.",
            );
          } catch {
            setError(
              "Couldn’t save. Check your sign-in and whether the packet changed, then try again. Your note is still here.",
            );
          } finally {
            setPending(false);
          }
        })();
      }}
    >
      {changed && (
        <div role="alert">
          <p>
            This packet changed while you were reviewing it. Read the updated
            packet above before responding. Your note is preserved.
          </p>
          <button
            type="button"
            onClick={() => {
              setExpectedRevision(entry.revision ?? 0);
              setDecision("");
              setMessage("");
            }}
          >
            I’ve read the updated packet
          </button>
        </div>
      )}
      <fieldset disabled={pending || !entry.reviewPacket}>
        <legend>Your response</legend>
        {options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name={`review-${entry._id}`}
              value={option.value}
              checked={decision === option.value}
              onChange={() => {
                setDecision(option.value);
                setMessage("");
              }}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
      <label htmlFor={`note-${entry._id}`}>Optional note</label>
      <textarea
        id={`note-${entry._id}`}
        maxLength={2000}
        rows={4}
        value={note}
        disabled={pending}
        onChange={(e) => {
          setNote(e.target.value);
          setMessage("");
        }}
      />
      <p className="soft">
        Your response and note will be public. “Explain more” saves a request;
        it does not generate an answer immediately.
      </p>
      <button
        className="action"
        disabled={pending || changed || !decision || !entry.reviewPacket}
      >
        {pending ? "Saving…" : "Save review"}
      </button>
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
