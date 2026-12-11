import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { Tally } from "./App";

const meta = {
  title: "Build log/Cause filter",
  component: Tally,
  args: {
    cause: undefined,
    counts: [
      { cause: "other", count: 3, reviewed: 1 },
      { cause: "tooling-or-env", count: 1, reviewed: 0 },
      { cause: "docs-gap", count: 0, reviewed: 0 },
    ],
    onChange: fn(),
  },
  decorators: [
    (Story) => (
      <main className="row">
        <div className="record">
          <Story />
        </div>
      </main>
    ),
  ],
} satisfies Meta<typeof Tally>;
export default meta;
type Story = StoryObj<typeof meta>;

export const AllEntries: Story = {
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByRole("button", { name: /All entries/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: /^Other/ }));
    await expect(args.onChange).toHaveBeenCalledWith("other");
  },
};
export const Selected: Story = { args: { cause: "other" } };
export const Loading: Story = { args: { counts: undefined } };
export const Empty: Story = { args: { counts: [] } };
