import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { ClosingTime } from "./ClosingTime";

const meta = {
  title: "Talks/Automatic closure",
  component: ClosingTime,
  decorators: [
    (Story) => (
      <div className="shell">
        <main>
          <section className="row entry">
            <div className="record">
              <Story />
            </div>
            <aside className="margin">Speaker view</aside>
          </section>
        </main>
      </div>
    ),
  ],
  args: { open: true, save: fn(async () => {}) },
} satisfies Meta<typeof ClosingTime>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Unscheduled: Story = {};
export const Scheduled: Story = {
  args: { closesAt: Date.UTC(2030, 5, 20, 18) },
};
export const Closed: Story = { args: { open: false } };
export const InvalidTime: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Save closing time" }),
    );
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Choose a future",
    );
    await expect(args.save).not.toHaveBeenCalled();
  },
};
function Interactive() {
  const [closesAt, setTime] = useState<number | undefined>(
    Date.UTC(2030, 5, 20, 18),
  );
  return (
    <ClosingTime
      open
      closesAt={closesAt}
      save={async (time) => setTime(time ?? undefined)}
    />
  );
}
export const Cancel: Story = {
  render: () => <Interactive />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Cancel automatic closure" }),
    );
    await expect(
      await canvas.findByText("No automatic closure scheduled."),
    ).toBeVisible();
  },
};
export const SaveFailure: Story = {
  args: {
    closesAt: Date.UTC(2030, 5, 20, 18),
    save: fn(async () => {
      throw new Error("offline");
    }),
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Cancel automatic closure" }),
    );
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Couldn’t save",
    );
    await expect(canvas.getByText(/Scheduled closure:/)).toBeVisible();
  },
};
