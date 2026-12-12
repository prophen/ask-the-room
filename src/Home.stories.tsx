import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Home } from "./App";

const meta = {
  title: "Pages/Home",
  component: Home,
  decorators: [
    (Story) => (
      <div className="shell">
        <main>
          <Story />
        </main>
      </div>
    ),
  ],
} satisfies Meta<typeof Home>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { sampleCode: "SAMPLE" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: "Join the sample talk" }),
    ).toHaveAttribute("href", "/t/SAMPLE");
    await expect(
      canvas.getByRole("link", { name: "Read the build log" }),
    ).toHaveAttribute("href", "/build-log");
  },
};

export const SampleUnavailable: Story = { args: { sampleCode: null } };
export const SampleLoading: Story = { args: { sampleCode: undefined } };
