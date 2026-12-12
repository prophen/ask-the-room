import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { ConvexError } from "convex/values";
import { api } from "../convex/_generated/api";
import { Audience } from "./Audience";
import { Speaker } from "./Speaker";
import { SpeakerSignIn } from "./SpeakerSignIn";

export function CreateTalkForm({
  create,
  active = true,
}: {
  active?: boolean;
  create: (title: string) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      className="talk-form"
      hidden={!active}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending || !active) return;
        setPending(true);
        setError("");
        void create(title)
          .catch((e: unknown) =>
            setError(
              e instanceof ConvexError
                ? String(e.data)
                : "Couldn’t create the talk. Your title is still here; please try again.",
            ),
          )
          .finally(() => setPending(false));
      }}
    >
      <label htmlFor="talk-title">Talk title</label>
      <input
        id="talk-title"
        required
        maxLength={120}
        value={title}
        disabled={pending || !active}
        onChange={(e) => setTitle(e.target.value)}
      />
      <p className="soft">
        Up to 120 characters. You’ll get a code to share with the room.
      </p>
      <button className="action" disabled={pending || !active || !title.trim()}>
        {pending ? "Creating talk…" : "Create talk"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
function SignOut() {
  const { signOut } = useAuthActions();
  const [error, setError] = useState("");
  return (
    <>
      <button
        className="action"
        onClick={() => {
          void signOut().catch(() =>
            setError("Couldn’t sign out. Please try again."),
          );
        }}
      >
        Sign out
      </button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
export function StartTalk() {
  const viewer = useQuery(api.users.viewer);
  const create = useMutation(api.talks.create);
  return (
    <section className="row entry">
      <div className="record">
        <h1>Start a talk</h1>
        <CreateTalkForm
          active={Boolean(viewer)}
          create={async (title) => {
            const code = await create({ title });
            window.location.assign(`/t/${code}/speaker`);
          }}
        />
        {viewer === undefined ? (
          <p>Checking sign-in…</p>
        ) : viewer ? (
          <SignOut />
        ) : (
          <SpeakerSignIn />
        )}
      </div>
      <aside className="margin">
        <p>One talk, one room.</p>
        <p className="soft">Your audience can join without an account.</p>
      </aside>
    </section>
  );
}
export function ShareTalk({
  code,
  origin = window.location.origin,
}: {
  code: string;
  origin?: string;
}) {
  const [feedback, setFeedback] = useState("");
  const audiencePath = `/t/${code}`;
  return (
    <div className="talk-share">
      <p>Join code</p>
      <p className="join-code">{code}</p>
      <p>
        <a href={audiencePath}>Audience link</a>
      </p>
      <input
        aria-label="Audience URL"
        readOnly
        value={new URL(audiencePath, origin).href}
        onFocus={(e) => e.currentTarget.select()}
      />
      <button
        className="action"
        onClick={() => {
          setFeedback("");
          void (async () => {
            try {
              await navigator.clipboard.writeText(
                new URL(audiencePath, origin).href,
              );
              setFeedback("Audience link copied.");
            } catch {
              setFeedback(
                "Couldn’t copy. Select the audience URL above and copy it manually.",
              );
            }
          })();
        }}
      >
        Copy audience link
      </button>
      <p role="status">{feedback}</p>
      <p>
        <a href={`${audiencePath}/speaker`}>Speaker link</a>
      </p>
    </div>
  );
}
export function TalkPage({
  code,
  speaker,
}: {
  code: string;
  speaker: boolean;
}) {
  const talk = useQuery(api.talks.getByCode, { code });
  const viewer = useQuery(api.users.viewer);
  if (talk === undefined)
    return (
      <div className="note">
        <p>Loading talk…</p>
      </div>
    );
  if (!talk)
    return (
      <div className="note">
        <h1>Talk not found</h1>
        <p>Check the six-character code with your speaker.</p>
        <a href="/">Go home</a>
      </div>
    );
  return (
    <section className={`row entry${talk.intakeOpen ? "" : " talk-closed"}`}>
      <div className="record">
        <h1>{talk.title}</h1>
        {talk.sample && (
          <p className="soft">
            Shared sample: questions labeled “Sample question” are invented,
            including the answered-state example. Votes started at zero; later
            questions and votes may come from visitors. Everything here is
            public. Reset restores seeded text and status but keeps visitor
            questions and all votes. To try speaker controls,
            <a href="/start"> start your own talk</a>.
          </p>
        )}
        {speaker ? (
          viewer === undefined ? (
            <p>Checking sign-in…</p>
          ) : !viewer ? (
            <SpeakerSignIn />
          ) : !talk.isSpeaker ? (
            <p>
              This talk belongs to another speaker.{" "}
              <a href={`/t/${talk.code}`}>Open the audience view</a>.
            </p>
          ) : (
            <>
              <Speaker
                code={talk.code}
                open={talk.intakeOpen}
                closesAt={talk.closesAt}
              />
              <details>
                <summary>Share this talk</summary>
                <ShareTalk code={talk.code} />
              </details>
              <SignOut />
            </>
          )
        ) : (
          <Audience code={talk.code} open={talk.intakeOpen} />
        )}
      </div>
      <aside className="margin">
        <p>{talk.intakeOpen ? "Questions open" : "Questions closed"}</p>
        <p className="soft">{talk.code}</p>
      </aside>
    </section>
  );
}
