import { useId, useState } from "react";
import { ConvexError } from "convex/values";
import { parseLocalClosingTime } from "./localClosingTime";
import { SpeakerAction } from "./Speaker";

export function ClosingTime({
  open,
  closesAt,
  save,
}: {
  open: boolean;
  closesAt?: number;
  save: (time: number | null) => Promise<unknown>;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const format = (time: number) =>
    new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "long",
    }).format(time);
  const parsed = parseLocalClosingTime(draft);
  return (
    <section className="closing-time">
      <h2>Automatic closure</h2>
      <p id={`${id}-help`}>
        Optional. Times use your browser’s timezone ({zone}). Saving replaces
        the timer; manual close or reopen cancels it. Voting stays open. Closure
        may arrive shortly after the chosen time. Repeated daylight-saving times
        use the first occurrence; nonexistent local times cannot be saved.
      </p>
      <p role="status">
        {closesAt === undefined
          ? "No automatic closure scheduled."
          : `Scheduled closure: ${format(closesAt)}`}
      </p>
      {open ? (
        <>
          <label htmlFor={id}>Close questions at</label>
          <input
            id={id}
            type="datetime-local"
            value={draft}
            aria-describedby={`${id}-help`}
            onChange={(e) => setDraft(e.target.value)}
          />
          {Number.isFinite(parsed) && (
            <p>
              Chosen instant: {format(parsed)} (UTC
              {new Date(parsed).getTimezoneOffset() <= 0 ? "+" : "−"}
              {Math.abs(new Date(parsed).getTimezoneOffset() / 60)})
            </p>
          )}
          <SpeakerAction
            label="Save closing time"
            action={async () => {
              if (!Number.isFinite(parsed) || parsed <= Date.now())
                throw new ConvexError(
                  "Choose a future, valid local date and time.",
                );
              await save(parsed);
            }}
          />
        </>
      ) : (
        <p>Open questions to schedule a closing time.</p>
      )}
      {closesAt !== undefined && (
        <SpeakerAction
          label="Cancel automatic closure"
          action={() => save(null)}
        />
      )}
    </section>
  );
}
