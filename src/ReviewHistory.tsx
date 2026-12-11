import { useState } from "react";
import { usePaginatedQuery } from "convex/react";
import { api } from "../convex/_generated/api";
type Event = (typeof api.buildLog.history)["_returnType"]["page"][number];
const labels = {
  "clear-and-fair": "Clear and fair",
  "explain-more": "Explain more",
  unresolved: "Leave unresolved",
};
export function ReviewHistory({
  id,
  revision,
}: {
  id: string;
  revision: number;
}) {
  const [open, setOpen] = useState(false);
  const { results, status, loadMore } = usePaginatedQuery(
    api.buildLog.history,
    open ? { id } : "skip",
    { initialNumItems: 5 },
  );
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Review history</summary>
      {open && (
        <ReviewHistoryList
          events={results}
          revision={revision}
          status={status}
          loadMore={() => loadMore(5)}
        />
      )}
    </details>
  );
}
export function ReviewHistoryList({
  events,
  revision,
  status,
  loadMore,
}: {
  events: Event[];
  revision: number;
  status: "LoadingFirstPage" | "CanLoadMore" | "LoadingMore" | "Exhausted";
  loadMore: () => void;
}) {
  return (
    <div className="review-history">
      <p className="soft">
        Newest first. Earlier responses remain part of the record; they do not
        approve a changed packet.
      </p>
      {status === "LoadingFirstPage" ? (
        <p role="status">Loading review history…</p>
      ) : events.length === 0 ? (
        <p>
          No saved response history. Responses overwritten before history was
          added may be unavailable.
        </p>
      ) : (
        <ol>
          {events.map((event) => (
            <li key={event._id}>
              <p>
                <strong>{labels[event.response.decision]}</strong>
              </p>
              <p className="soft">
                <time dateTime={new Date(event.response.at).toISOString()}>
                  {new Date(event.response.at).toLocaleString()}
                </time>{" "}
                · Packet revision {event.revision}
                {event.revision !== revision ? " (earlier packet)" : ""}
              </p>
              {event.response.note && (
                <p className="review-note">{event.response.note}</p>
              )}
              {event.source === "existing-response" && (
                <p className="soft">
                  Preserved from the response saved before history was added.
                </p>
              )}
              {event.source === "recovered" && (
                <p className="soft">
                  Recovered from recorded evidence: {event.evidence}
                </p>
              )}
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
          {status === "LoadingMore" ? "Loading…" : "Load older responses"}
        </button>
      )}
    </div>
  );
}
