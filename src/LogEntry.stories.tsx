import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { LogEntry } from "./App";

// Synthetic fixtures only: stories never query or write the live build log.
const entry: ComponentProps<typeof LogEntry>["entry"] = {
  _id: "storybook-entry",
  _creationTime: 1796904000000,
  at: 1796904000000,
  feature: "Example finding",
  phase: "ui",
  whoHitIt: "agent",
  task: "Show the evidence and review status beside a build-log entry.",
  whatTried: "Rendered a synthetic entry in Storybook.",
  docsConsulted: [],
  docsAnswered: "did-not-look",
  cause: "other",
  resolution: "This is sample content, not a finding from the experiment.",
  reviewed: false,
  revision: 0,
  reviewPacket: {
    whatHappened: "This example shows the layout of an unreviewed account.",
    evidence: [
      "Synthetic fixture in src/LogEntry.stories.tsx; no live data is used.",
    ],
    interpretation: "No cause is being asserted about the real application.",
    uncertainty: "This fixture does not establish that a real issue occurred.",
  },
};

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
