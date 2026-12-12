import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { VoteButton } from "./Audience";
import type { Id } from "../convex/_generated/dataModel";
const meta = {
  title: "Audience/Votes",
  component: VoteButton,
  args: {
    question: {
      _id: "synthetic-question" as Id<"questions">,
      _creationTime: 1,
      body: "How are votes counted?",
      status: "unanswered",
      voteCount: 2,
      hasVoted: false,
    },
    vote: fn(async () => {}),
  },
} satisfies Meta<typeof VoteButton>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Ready: Story = {};
export const Selected: Story = {
  args: { question: { ...meta.args.question, hasVoted: true } },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Upvote: How are votes counted?",
    });
    await expect(button).toHaveTextContent("Upvote");
    await expect(button).toHaveAttribute("aria-pressed", "true");
  },
};
export const PendingBlocksRepeat: Story = {
  args: {
    vote: fn(() => new Promise<void>((resolve) => setTimeout(resolve, 600))),
  },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button");
    await userEvent.click(button);
    await expect(canvas.getByRole("status")).toHaveTextContent("Saving vote");
    await userEvent.click(button);
    await expect(args.vote).toHaveBeenCalledTimes(1);
    await expect(button).toHaveFocus();
    await waitFor(() =>
      expect(button).toHaveAttribute("aria-disabled", "false"),
    );
  },
};
export const Failure: Story = {
  args: {
    vote: fn(async () => {
      throw new Error("Synthetic failure");
    }),
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button");
    await userEvent.click(button);
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Couldn’t save your vote",
    );
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await expect(button).toHaveAttribute("aria-disabled", "false");
    await expect(button).toHaveFocus();
  },
};
