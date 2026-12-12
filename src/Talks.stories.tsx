import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { CreateTalkForm, ShareTalk } from "./Talks";

const meta = {
  title: "Talks/Create",
  component: CreateTalkForm,
  decorators: [
    (Story) => (
      <div className="shell">
        <main>
          <section className="row entry">
            <div className="record">
              <h1>Start a talk</h1>
              <Story />
            </div>
            <aside className="margin">One talk, one room.</aside>
          </section>
        </main>
      </div>
    ),
  ],
} satisfies Meta<typeof CreateTalkForm>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Ready: Story = { args: { create: fn(async () => {}) } };
export const FailureKeepsTitle: Story = {
  args: {
    create: fn(async () => {
      throw new Error("Synthetic failure");
    }),
  },
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByLabelText("Talk title"),
      "A title worth keeping",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Create talk" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Couldn’t create",
    );
    await expect(canvas.getByLabelText("Talk title")).toHaveValue(
      "A title worth keeping",
    );
    await expect(
      canvas.getByRole("button", { name: "Create talk" }),
    ).toBeEnabled();
  },
};
export const Share: Story = {
  args: { create: fn(async () => {}) },
  render: () => (
    <ShareTalk code="ABC234" origin="https://ask-the-room.example" />
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "Audience link" }),
    ).toHaveAttribute("href", "/t/ABC234");
    await expect(
      canvas.getByRole("link", { name: "Speaker link" }),
    ).toHaveAttribute("href", "/t/ABC234/speaker");
    await expect(canvas.getByLabelText("Audience URL")).toHaveValue(
      "https://ask-the-room.example/t/ABC234",
    );
    const writeText = fn(async () => {});
    const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    try {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText },
      });
      await userEvent.click(
        canvas.getByRole("button", { name: "Copy audience link" }),
      );
      await expect(canvas.getByRole("status")).toHaveTextContent(
        "Audience link copied.",
      );
      await expect(writeText).toHaveBeenCalledWith(
        "https://ask-the-room.example/t/ABC234",
      );
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: fn(async () => {
            throw new Error("Denied");
          }),
        },
      });
      await userEvent.click(
        canvas.getByRole("button", { name: "Copy audience link" }),
      );
      await expect(canvas.getByRole("status")).toHaveTextContent(
        "Couldn’t copy.",
      );
    } finally {
      if (original) Object.defineProperty(navigator, "clipboard", original);
      else Reflect.deleteProperty(navigator, "clipboard");
    }
  },
};

function SessionTransition() {
  const [active, setActive] = useState(true);
  return (
    <>
      <button onClick={() => setActive(!active)}>Toggle test session</button>
      <CreateTalkForm active={active} create={async () => {}} />
    </>
  );
}
export const SessionLossKeepsTitle: Story = {
  args: { create: fn(async () => {}) },
  render: () => <SessionTransition />,
  play: async ({ canvas }) => {
    await userEvent.type(
      canvas.getByLabelText("Talk title"),
      "Keep across sign-in",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Toggle test session" }),
    );
    await expect(canvas.getByLabelText("Talk title")).not.toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Toggle test session" }),
    );
    await expect(canvas.getByLabelText("Talk title")).toBeVisible();
    await expect(canvas.getByLabelText("Talk title")).toHaveValue(
      "Keep across sign-in",
    );
  },
};
