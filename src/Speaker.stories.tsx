import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { ConvexError } from "convex/values";
import { SpeakerQuestions, IntakeControl, SpeakerAction } from "./Speaker";
import type { Id } from "../convex/_generated/dataModel";

const question = {
  _id: "question1" as Id<"questions">,
  _creationTime: 1,
  hasVoted: false,
  status: "unanswered" as const,
  voteCount: 12,
  body: "How do we make room for questions that need a longer conversation?",
};
const meta = {
  title: "Talks/Speaker",
  component: SpeakerQuestions,
  decorators: [
    (Story, context) => (
      <div className="shell">
        <main>
          {context.name === "Closed And Reopened" ? (
            <Story />
          ) : (
            <section className="row entry">
              <div className="record">
                <h1>
                  {context.name === "Long Question"
                    ? "A long title for a conversation about how to include everyone and keep questions readable across phone and projector views".padEnd(
                        120,
                        "x",
                      )
                    : "Running a conversation with the whole room"}
                </h1>
                <Story />
              </div>
              <aside className="margin">Speaker view · ABC234</aside>
            </section>
          )}
        </main>
      </div>
    ),
  ],
  args: {
    questions: [question],
    status: "Exhausted",
    loadMore: fn(),
    moderate: fn(async () => {}),
  },
} satisfies Meta<typeof SpeakerQuestions>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Ready: Story = {};
export const LongQuestion: Story = {
  args: {
    questions: [
      {
        ...question,
        body: "What changes when we design a conversation for everyone in the room, including people who need time to think before asking, people joining remotely, and people whose questions do not attract the most votes? ".padEnd(
          280,
          "x",
        ),
      },
    ],
  },
};
export const Empty: Story = { args: { questions: [] } };
export const Loading: Story = {
  args: { questions: [], status: "LoadingFirstPage" },
};
export const PermissionFailure: Story = {
  args: {
    moderate: fn(async () => {
      throw new ConvexError("Sign in as this talk’s speaker to make changes.");
    }),
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Mark answered" }),
    );
    await expect(await canvas.findByRole("alert")).toHaveTextContent("Sign in");
    await expect(canvas.getByText(question.body)).toBeVisible();
  },
};
function Interactive() {
  const [questions, setQuestions] = useState([
    question,
    {
      ...question,
      _id: "question2" as Id<"questions">,
      voteCount: 2,
      body: "A second question",
    },
  ]);
  return (
    <SpeakerQuestions
      questions={questions}
      status="Exhausted"
      loadMore={() => {}}
      moderate={async (id) => {
        setQuestions((q) => q.filter((item) => item._id !== id));
      }}
    />
  );
}
export const AnswerAndHide: Story = {
  render: () => <Interactive />,
  play: async ({ canvas }) => {
    await userEvent.click(
      within(canvas.getAllByRole("listitem")[0]).getByRole("button", {
        name: "Mark answered",
      }),
    );
    await expect(
      canvas.getByRole("heading", { name: "Questions from the room" }),
    ).toHaveFocus();
    await expect(canvas.queryByText(question.body)).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Hide" }));
    await expect(canvas.getByText(/No unanswered questions/)).toBeVisible();
  },
};
function Intake() {
  const [open, setOpen] = useState(false);
  return (
    <div className={`row entry${open ? "" : " talk-closed"}`}>
      <div className="record">
        <h1>Running a conversation with the whole room</h1>
        <IntakeControl open={open} setIntake={async (next) => setOpen(next)} />
      </div>
      <aside className="margin">
        {open ? "Questions open" : "Questions closed"}
      </aside>
    </div>
  );
}
export const ClosedAndReopened: Story = {
  render: () => <Intake />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Open questions" }),
    );
    await expect(
      canvas.getByRole("button", { name: "Close questions" }),
    ).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Close questions" }),
    );
    await expect(
      canvas.getByRole("button", { name: "Open questions" }),
    ).toBeVisible();
  },
};
export const PendingBlocksRepeat: Story = {
  render: () => (
    <SpeakerAction label="Close questions" action={pendingAction} />
  ),
  play: async ({ canvas }) => {
    pendingAction.mockClear();
    const button = canvas.getByRole("button", { name: "Close questions" });
    await userEvent.click(button);
    await userEvent.click(button);
    await expect(button).toHaveFocus();
    await expect(pendingAction).toHaveBeenCalledTimes(1);
  },
};
const pendingAction = fn(() => new Promise<void>(() => {}));
