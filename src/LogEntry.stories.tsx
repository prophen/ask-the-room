import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { LogEntry } from "./App";

import { entry } from "./reviewFixture";

const meta = {
  title: "Build log/Entry",
  component: LogEntry,
  args: { entry, isOwner: false },
  decorators: [
    (Story) => (
      <div className="shell">
        <main>
          <Story />
        </main>
      </div>
    ),
  ],
} satisfies Meta<typeof LogEntry>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Unreviewed: Story = {};
export const Reviewed: Story = {
  args: {
    entry: {
      ...entry,
      reviewed: true,
      reviewResponse: {
        decision: "clear-and-fair",
        note: "This sample account is clear.",
        at: entry.at,
      },
    },
  },
};
export const ExplanationRequested: Story = {
  args: {
    entry: {
      ...entry,
      reviewResponse: {
        decision: "explain-more",
        note: "Please explain what the check establishes.",
        at: entry.at,
      },
    },
  },
};
export const MissingPacket: Story = {
  args: { entry: { ...entry, reviewPacket: undefined } },
};
export const Expanded: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText("Read the evidence"));
    await userEvent.click(
      canvas.getByText("Technical record", { exact: true }),
    );
    await expect(
      canvas.getByText(entry.reviewPacket!.interpretation),
    ).toBeVisible();
    await expect(canvas.getByText(entry.resolution)).toBeVisible();
  },
};
