import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { useState } from "react";
import { AskForm, JoinForm, QuestionList } from "./Audience";
const meta = {
  title: "Audience/Questions",
  component: AskForm,
  decorators: [
    (Story, context) => (
      <div className="shell">
        <main>
          <section
            className={`row entry${context.args.open === false ? " talk-closed" : ""}`}
          >
            <div className="record">
              <h1>Questions from the room</h1>
              <Story />
            </div>
            <aside className="margin">
              {context.args.open === false ? "Questions closed" : "ABC234"}
            </aside>
          </section>
        </main>
      </div>
    ),
  ],
  args: {
    open: true,
    submit: fn(async () => {}),
    getIdentity: () => "synthetic-browser-id",
  },
} satisfies Meta<typeof AskForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Ready: Story = {};
export const KeyboardSubmit: Story = {
  play: async ({ canvas, args }) => {
    const input = canvas.getByLabelText("Your question");
    await userEvent.type(input, "How does this work?");
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    await expect(args.submit).toHaveBeenCalledWith(
      "How does this work?",
      "synthetic-browser-id",
    );
    await expect(input).toHaveValue("");
    await expect(input).toHaveFocus();
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Question sent.",
    );
  },
};
export const FailureKeepsDraft: Story = {
  args: {
    submit: fn(async () => {
      throw new Error("Synthetic failure");
    }),
  },
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByLabelText("Your question"),
      "Keep this draft",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Ask question" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Your draft is still here",
    );
    await expect(canvas.getByLabelText("Your question")).toHaveValue(
      "Keep this draft",
    );
  },
};
export const StorageUnavailable: Story = {
  args: {
    getIdentity: () => {
      throw new Error("Synthetic storage failure");
    },
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Browser storage is unavailable",
    );
    await expect(
      canvas.getByRole("button", { name: "Ask question" }),
    ).toBeDisabled();
  },
};
function Closing() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button onClick={() => setOpen(!open)}>Toggle intake</button>
      <AskForm
        open={open}
        submit={async () => {}}
        getIdentity={() => "synthetic-browser-id"}
      />
    </>
  );
}
export const CloseKeepsDraft: Story = {
  render: () => <Closing />,
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByLabelText("Your question"),
      "Still thinking",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Toggle intake" }),
    );
    await expect(
      canvas.getByRole("button", { name: "Ask question" }),
    ).toBeDisabled();
    await expect(canvas.getByLabelText("Your question")).toHaveValue(
      "Still thinking",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Toggle intake" }),
    );
    await expect(
      canvas.getByRole("button", { name: "Ask question" }),
    ).toBeEnabled();
  },
};
export const Join: Story = {
  render: () => <JoinForm navigate={fn()} />,
  play: async ({ canvas }) => {
    await userEvent.type(canvas.getByLabelText("Join code"), "bad{Enter}");
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "six letters or numbers",
    );
  },
};
export const Loading: Story = {
  render: () => (
    <QuestionList
      questions={[]}
      status="LoadingFirstPage"
      loadMore={() => {}}
    />
  ),
};
export const Empty: Story = {
  render: () => (
    <QuestionList questions={[]} status="Exhausted" loadMore={() => {}} />
  ),
};
export const Closed: Story = {
  args: { open: false },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelectorAll(".row.entry")).toHaveLength(1);
    await expect(canvasElement.querySelectorAll(".margin")).toHaveLength(1);
    await expect(
      canvas.getByRole("button", { name: "Ask question" }),
    ).toBeDisabled();
    await expect(
      canvas.getByText("Questions closed", { exact: true }),
    ).toBeVisible();
  },
};

export const RefreshIdentityBeforeSubmit: Story = {
  args: {
    getIdentity: fn(() => "initial-browser-id"),
    submit: fn(async () => {}),
  },
  play: async ({ canvas, args }) => {
    await userEvent.type(
      canvas.getByLabelText("Your question"),
      "Use shared storage",
    );
    (args.getIdentity as ReturnType<typeof fn>).mockReturnValue(
      "updated-browser-id",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Ask question" }));
    await expect(args.submit).toHaveBeenCalledWith(
      "Use shared storage",
      "updated-browser-id",
    );
  },
};
