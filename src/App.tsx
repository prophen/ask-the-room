import { Component, useState, type ReactNode } from "react";
import { usePaginatedQuery, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { causes } from "../convex/components/buildLog/validators";

import { JoinForm, AudienceBoundary } from "./Audience";
import { StartTalk, TalkPage } from "./Talks";
import { OwnerSignIn } from "./OwnerSignIn";
import { ReviewControls } from "./ReviewControls";
import { ReviewHistory } from "./ReviewHistory";

type Cause = (typeof causes)[number];
const labels: Record<Cause, string> = {
  "docs-gap": "Docs gap",
  "docs-unclear": "Unclear docs",
  "docs-outdated": "Outdated docs",
  "agent-ignored-docs": "Agent missed docs",
  "product-bug": "Product bug",
  "missing-feature": "Missing feature",
  "my-prompt": "The prompt",
  "tooling-or-env": "Tools & environment",
  other: "Other",
};
function SafeLink({ href }: { href: string }) {
  if (!/^https?:\/\//i.test(href)) return <span>{href}</span>;
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {href}
    </a>
  );
}
class LogBoundary extends Component<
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
        <h2>The log couldn’t load.</h2>
        <p>Try refreshing the page in a moment.</p>
        <button className="action" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
const docsLabels = {
  yes: "yes",
  partly: "partly",
  no: "no",
  "did-not-look": "nobody looked",
} as const;
type Counts = (typeof api.buildLog.counts)["_returnType"];
type Entry = (typeof api.buildLog.list)["_returnType"]["page"][number];

/** The record sits on the page; a person's decision about it sits in the margin. */
export function LogEntry({
  entry,
  isOwner,
  history,
}: {
  entry: Entry;
  isOwner: boolean;
  history?: ReactNode;
}) {
  const fromAgent = entry.whoHitIt === "agent";
  return (
    <article className="row entry">
      <div className="record">
        <h3>{entry.feature}</h3>
        <p className="soft">
          <time dateTime={new Date(entry.at).toISOString()}>
            {new Date(entry.at).toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </time>
          , {entry.phase} phase. Docs answered it:{" "}
          {docsLabels[entry.docsAnswered]}.
        </p>
        <p>{entry.task}</p>
        <section
          className="review-packet"
          aria-label={`Review packet: ${entry.feature}`}
        >
          {entry.reviewPacket ? (
            <>
              <dl>
                <dt>What happened</dt>
                <dd>{entry.reviewPacket.whatHappened}</dd>
                <dt>What’s uncertain</dt>
                <dd>{entry.reviewPacket.uncertainty}</dd>
              </dl>
              {/* Open for the owner, who needs all of it to respond. */}
              <details open={isOwner && !entry.reviewed}>
                <summary>
                  <span className="when-closed">Read the evidence</span>
                  <span className="when-open">Hide the evidence</span>
                  <span className="sr-only">: {entry.feature}</span>
                </summary>
                <dl>
                  <dt>Evidence</dt>
                  <dd>
                    <ul>
                      {entry.reviewPacket.evidence.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </dd>
                  <dt>Proposed interpretation</dt>
                  <dd>{entry.reviewPacket.interpretation}</dd>
                </dl>
              </details>
            </>
          ) : (
            <p className="soft">
              A review packet hasn’t been prepared yet. Leave this entry
              unresolved until the evidence is explained.
            </p>
          )}
        </section>
        <details>
          <summary>
            <span className="when-closed">Technical record</span>
            <span className="when-open">Hide the technical record</span>
            <span className="sr-only">: {entry.feature}</span>
          </summary>
          <dl>
            <dt>Who hit it</dt>
            <dd>{fromAgent ? "Coding agent" : "Nikema"}</dd>
            <dt>First attempt</dt>
            <dd>{entry.whatTried}</dd>
            {entry.error && (
              <>
                <dt>What happened</dt>
                <dd className="error">{entry.error}</dd>
              </>
            )}
            <dt>Resolution</dt>
            <dd>{entry.resolution}</dd>
            {entry.suggestedFix && (
              <>
                <dt>Suggested fix</dt>
                <dd>{entry.suggestedFix}</dd>
              </>
            )}
            {entry.evidence && (
              <>
                <dt>Evidence</dt>
                <dd>{entry.evidence}</dd>
              </>
            )}
            {entry.timeLostMinutes !== undefined && (
              <>
                <dt>Time lost</dt>
                <dd>{entry.timeLostMinutes} minutes (rough estimate)</dd>
              </>
            )}
            {entry.docsConsulted.length > 0 && (
              <>
                <dt>Docs consulted</dt>
                <dd>
                  <ul>
                    {entry.docsConsulted.map((url, index) => (
                      <li key={`${index}-${url}`}>
                        <SafeLink href={url} />
                      </li>
                    ))}
                  </ul>
                </dd>
              </>
            )}
          </dl>
        </details>
      </div>
      <div className="margin">
        {entry.reviewed ? (
          <>
            <p className="mark">{labels[entry.cause]}</p>
            <p>
              Nikema reviewed this account and found it clear and fair to
              publish.
            </p>
          </>
        ) : (
          <>
            <div className="blank" aria-hidden="true" />
            <p className="soft">Not reviewed yet</p>
            <p>
              {fromAgent ? "Proposed cause" : "Provisional cause"}:{" "}
              <strong>{labels[entry.cause]}</strong>
            </p>
          </>
        )}
        {entry.reviewResponse && (
          <div className="saved-review">
            {entry.reviewResponse.decision !== "clear-and-fair" && (
              <p className="mark">
                {entry.reviewResponse.decision === "explain-more"
                  ? "Explanation requested"
                  : "Left unresolved"}
              </p>
            )}
            {entry.reviewResponse.note && (
              <p className="review-note">{entry.reviewResponse.note}</p>
            )}
            <p className="soft">
              Saved {new Date(entry.reviewResponse.at).toLocaleString()}
            </p>
          </div>
        )}
        {history}
        {isOwner && <ReviewControls entry={entry} key={entry._id} />}
      </div>
    </article>
  );
}

export function Tally({
  counts,
  cause,
  onChange,
}: {
  counts: Counts | undefined;
  cause: Cause | undefined;
  onChange: (cause: Cause | undefined) => void;
}) {
  if (!counts) return <p className="soft">Counting entries…</p>;
  const total = counts.reduce((sum, item) => sum + item.count, 0);
  const found = counts
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count);
  const unused = counts.filter((item) => item.count === 0);
  return (
    <div className="tally" role="group" aria-label="Filter entries by cause">
      <button
        aria-pressed={cause === undefined}
        onClick={() => onChange(undefined)}
      >
        <span>All entries</span>
        <span />
        <b>{total}</b>
      </button>
      {found.map((item) => (
        <button
          key={item.cause}
          aria-pressed={cause === item.cause}
          onClick={() => onChange(item.cause)}
        >
          <span>{labels[item.cause]}</span>
          <span className="boxes" aria-hidden="true">
            {Array.from({ length: item.count }, (_, index) => (
              <i
                key={index}
                className={index < item.reviewed ? "reviewed" : ""}
              />
            ))}
          </span>
          <b>
            {item.count}
            <span className="sr-only">, {item.reviewed} reviewed</span>
          </b>
        </button>
      ))}
      <p className="soft">
        One box per entry. Blue boxes have been reviewed.
        {found.length > 0 &&
          unused.length > 0 &&
          ` Nothing logged under: ${unused
            .map((item) => labels[item.cause].toLowerCase())
            .join(", ")}.`}
      </p>
    </div>
  );
}

function BuildLog() {
  const viewer = useQuery(api.users.viewer);
  const [cause, setCause] = useState<Cause | undefined>();
  const counts = useQuery(api.buildLog.counts);
  const total = counts?.reduce((sum, item) => sum + item.count, 0);
  const reviewed = counts?.reduce((sum, item) => sum + item.reviewed, 0);
  const { results, status, loadMore } = usePaginatedQuery(
    api.buildLog.list,
    cause ? { cause } : {},
    { initialNumItems: 10 },
  );
  return (
    <>
      <div className="row intro">
        <div className="record">
          <h1>Where a coding agent got stuck on Convex</h1>
          <p>
            These are the snags from building this app. Each one is logged with
            evidence, a proposed interpretation, and what remains uncertain.
            Reviewing means the account is clear and fair to publish, not that
            Nikema has independently audited Convex. New entries appear as they
            are logged.
          </p>
          <Tally counts={counts} cause={cause} onChange={setCause} />
        </div>
        <div className="margin">
          <p className="mark">Nikema’s review</p>
          <p className="soft">
            {total ? `${reviewed} of ${total} entries checked. ` : ""}A blank
            line means the account is still awaiting review. Asking for more
            explanation or leaving it unresolved is always an option.
          </p>
          <OwnerSignIn />
        </div>
      </div>
      <h2 className="sr-only">
        {cause ? `${labels[cause]} entries` : "All entries"}, newest first
      </h2>
      <div aria-live="polite" aria-busy={status === "LoadingFirstPage"}>
        {status === "LoadingFirstPage" ? (
          <p className="note">Loading the build log…</p>
        ) : results.length === 0 ? (
          <div className="note">
            <h3>No entries{cause ? " with this cause" : " yet"}</h3>
            <p>
              {cause
                ? "Choose another cause to see the rest of the log."
                : "Snags will appear here as the build goes on."}
            </p>
          </div>
        ) : (
          results.map((entry) => (
            <LogEntry
              entry={entry}
              history={
                <ReviewHistory id={entry._id} revision={entry.revision ?? 0} />
              }
              isOwner={viewer?.owner === true}
              key={entry._id}
            />
          ))
        )}
      </div>
      {(status === "CanLoadMore" || status === "LoadingMore") && (
        <div className="note">
          <button
            className="action"
            disabled={status === "LoadingMore"}
            onClick={() => loadMore(10)}
          >
            {status === "LoadingMore" ? "Loading…" : "Load older entries"}
          </button>
        </div>
      )}
    </>
  );
}

function HomePage() {
  const sampleCode = useQuery(api.sample.get);
  return <Home sampleCode={sampleCode} />;
}

export function Home({ sampleCode }: { sampleCode?: string | null }) {
  return (
    <>
      <div className="row intro">
        <div className="record">
          <h1>
            Ask the speaker a question, and upvote the ones you want answered
          </h1>
          <p>
            Ask the Room is a live Q&A for talks. Join with a code to ask and
            upvote questions, or start a talk to manage questions as they
            arrive.
          </p>
        </div>
        <div className="margin" />
      </div>
      <section className="row entry" aria-label="Try the sample">
        <div className="record">
          <h2>Try a sample talk</h2>
          <p>
            Explore a shared demo with clearly labeled sample questions. Seeded
            questions are invented; votes start at zero. Your questions and
            votes are public, so keep personal information out.
          </p>
          {sampleCode ? (
            <a className="action" href={`/t/${sampleCode}`}>
              Join the sample talk
            </a>
          ) : (
            <p className="soft">
              {sampleCode === undefined
                ? "Checking sample availability…"
                : "The sample is not available yet. You can still start your own talk."}
            </p>
          )}
        </div>
        <div className="margin">
          <p>No account needed</p>
        </div>
      </section>
      <section className="row entry" aria-label="Build log">
        <div className="record">
          <h2>Build log</h2>
          <p>
            Recorded snags from building this app: what the agent tried, what
            the docs said, and what remains unresolved. The labeled
            authorization test record is synthetic, not a real finding.
          </p>
          <a className="action" href="/build-log">
            Read the build log
          </a>
        </div>
        <div className="margin">
          <p>
            <strong>Built with Convex and a coding agent</strong>
          </p>
        </div>
      </section>
      <section className="row entry" aria-label="Joining a talk">
        <div className="record">
          <h2>Join a talk</h2>
          <p>
            Enter the short code on the screen, with no account. Ask in up to
            280 characters and upvote other people’s questions.
          </p>
          <JoinForm />
        </div>
        <div className="margin">
          <p className="soft">No account needed</p>
        </div>
      </section>
      <section className="row entry" aria-label="Giving a talk">
        <div className="record">
          <h2>Give a talk</h2>
          <p>
            Put the top question on the projector, mark it answered, and close
            questions when time is up.
          </p>
        </div>
        <div className="margin">
          <a className="action" href="/start">
            Start a talk
          </a>
        </div>
      </section>
      <section className="row entry" aria-label="About this demo">
        <div className="record">
          <h2>A small, public demo</h2>
          <p>
            One speaker per talk. Closing questions stops new submissions;
            voting stays open. Votes use a browser ID, not verified people.
            There is no profanity filter or moderation beyond the speaker’s hide
            control.
          </p>
          <a href="https://github.com/prophen/ask-the-room">
            Source and setup guide
          </a>
        </div>
        <div className="margin">
          <p>Built for exploring, not sensitive Q&A.</p>
        </div>
      </section>
    </>
  );
}

export default function App() {
  const path = window.location.pathname.replace(/\/$/, "") || "/";
  const talkRoute = /^\/t\/([^/]+)(\/speaker)?$/.exec(path);
  return (
    <div className="shell">
      <header className="row">
        <div className="record">
          <a className="brand" href="/">
            Ask the Room
          </a>
        </div>
        <nav className="margin" aria-label="Main">
          <a
            href="/build-log"
            aria-current={path === "/build-log" ? "page" : undefined}
          >
            Build log
          </a>
        </nav>
      </header>
      <main>
        {path === "/build-log" ? (
          <LogBoundary>
            <BuildLog />
          </LogBoundary>
        ) : path === "/start" ? (
          <StartTalk />
        ) : talkRoute ? (
          <AudienceBoundary>
            <TalkPage code={talkRoute[1]} speaker={Boolean(talkRoute[2])} />
          </AudienceBoundary>
        ) : path === "/" ? (
          <HomePage />
        ) : (
          <div className="note">
            <h1>There’s no page at this address</h1>
            <a href="/">Go to the home page</a>
          </div>
        )}
      </main>
    </div>
  );
}
