import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { ReviewHistoryList } from "./ReviewHistory";
import type { ComponentProps } from "react";
const events: ComponentProps<typeof ReviewHistoryList>["events"] = [
  {
    _id: "event2",
    _creationTime: 2,
    entryId: "storybook-entry",
    revision: 1,
    source: "submitted",
    recordedAt: 1797000600578,
    response: {
      decision: "clear-and-fair",
      note: "The explanation answered my question.",
      at: 1797000600578,
    },
  },
  {
    _id: "event1",
    _creationTime: 1,
    entryId: "storybook-entry",
    revision: 0,
    source: "recovered",
    recordedAt: 1797000600578,
    evidence: "Synthetic captured response for this story.",
    response: {
      decision: "explain-more",
      note: "Is this fixed for future builds?",
      at: 1797000270408,
    },
  },
];
const meta = {
  title: "Build log/Review history",
  component: ReviewHistoryList,
  args: { events, revision: 1, status: "Exhausted", loadMore: fn() },
  decorators: [
    (Story) => (
      <main className="shell">
        <section className="row entry">
          <div className="record">
            <h1>Review history example</h1>
          </div>
          <aside className="margin">
            <Story />
          </aside>
        </section>
      </main>
    ),
  ],
} satisfies Meta<typeof ReviewHistoryList>;
export default meta;
type Story = StoryObj<typeof meta>;
export const SavedConversation: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("Is this fixed for future builds?"),
    ).toBeVisible();
    await expect(
      canvas.getByText("The explanation answered my question."),
    ).toBeVisible();
    await expect(canvas.getByText(/earlier packet/)).toBeVisible();
    await expect(
      canvas.getByText(/Recovered from recorded evidence/),
    ).toBeVisible();
  },
};
export const MoreResponses: Story = {
  args: { status: "CanLoadMore" },
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Load older responses" }),
    );
    await expect(args.loadMore).toHaveBeenCalledTimes(1);
  },
};
export const Empty: Story = { args: { events: [] } };
