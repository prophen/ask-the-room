import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";
import { ReviewForm } from "./ReviewControls";
import { entry } from "./reviewFixture";

const meta = {
  title: "Build log/Owner review",
  component: ReviewForm,
  args: { entry, respond: fn(async () => {}) },
  decorators: [
    (Story) => (
      <div className="shell">
        <main>
          <section className="row entry">
            <div className="record">
              <h1>Synthetic review packet</h1>
              <p>No real finding is reviewed by these tests.</p>
            </div>
            <aside className="margin">
              <Story />
            </aside>
          </section>
        </main>
      </div>
    ),
  ],
} satisfies Meta<typeof ReviewForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const AllThreeDecisions: Story = {
  play: async ({ canvas, args }) => {
    const save = canvas.getByRole("button", { name: "Save review" });
    await expect(save).toBeDisabled();
    for (const [label, decision, message] of [
      ["Clear and fair", "clear-and-fair", "Saved as reviewed."],
      ["Explain more", "explain-more", "Explanation requested."],
      ["Leave unresolved", "unresolved", "Saved as unresolved."],
    ]) {
      await userEvent.type(
        canvas.getByLabelText("Optional note"),
        "A synthetic public note",
      );
      await userEvent.click(canvas.getByRole("radio", { name: label }));
      await userEvent.click(save);
      await expect(await canvas.findByRole("status")).toHaveTextContent(
        message,
      );
      await expect(args.respond).toHaveBeenLastCalledWith({
        id: entry._id,
        expectedRevision: 0,
        decision,
        note: "A synthetic public note",
      });
      await expect(canvas.getByLabelText("Optional note")).toHaveValue("");
    }
    await expect(args.respond).toHaveBeenCalledTimes(3);
  },
};
export const SavedResponse: Story = {
  args: {
    entry: {
      ...entry,
      reviewResponse: {
        decision: "explain-more",
        note: "Saved synthetic note",
        at: entry.at,
      },
    },
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("radio", { name: "Explain more" }),
    ).toBeChecked();
    await expect(canvas.getByLabelText("Optional note")).toHaveValue("");
  },
};
export const SaveFailure: Story = {
  args: {
    respond: fn(async () => {
      throw new Error("Synthetic rejected write");
    }),
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Explain more" }));
    await userEvent.type(
      canvas.getByLabelText("Optional note"),
      "Keep my question",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Save review" }));
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "Your note is still here",
    );
    await expect(canvas.getByLabelText("Optional note")).toHaveValue(
      "Keep my question",
    );
    await expect(
      canvas.getByRole("radio", { name: "Explain more" }),
    ).toBeChecked();
    await expect(
      canvas.getByRole("button", { name: "Save review" }),
    ).toBeEnabled();
  },
};
export const Pending: Story = {
  args: { respond: fn(() => new Promise(() => {})) },
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("radio", { name: "Clear and fair" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Save review" }));
    const saving = await canvas.findByRole("button", { name: "Saving…" });
    await expect(saving).toBeDisabled();
    await userEvent.click(saving);
    await expect(canvas.getByLabelText("Optional note")).toBeDisabled();
    await expect(
      canvas.getByRole("radio", { name: "Explain more" }),
    ).toBeDisabled();
    await expect(args.respond).toHaveBeenCalledTimes(1);
  },
};
export const MissingPacket: Story = {
  args: { entry: { ...entry, reviewPacket: undefined } },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("radio", { name: "Clear and fair" }),
    ).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Save review" }),
    ).toBeDisabled();
    await expect(args.respond).not.toHaveBeenCalled();
  },
};
function Revising({ respond }: { respond: typeof meta.args.respond }) {
  const [revision, setRevision] = useState(0);
  return (
    <>
      <button onClick={() => setRevision((r) => r + 1)}>
        Simulate packet update
      </button>
      <ReviewForm entry={{ ...entry, revision }} respond={respond} />
    </>
  );
}
export const ChangedPacket: Story = {
  render: (args) => <Revising respond={args.respond} />,
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("radio", { name: "Clear and fair" }),
    );
    await userEvent.type(
      canvas.getByLabelText("Optional note"),
      "My draft survives",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Simulate packet update" }),
    );
    await expect(await canvas.findByRole("alert")).toHaveTextContent(
      "This packet changed",
    );
    await expect(
      canvas.getByRole("button", { name: "Save review" }),
    ).toBeDisabled();
    await expect(args.respond).not.toHaveBeenCalled();
    await userEvent.click(
      canvas.getByRole("button", { name: "I’ve read the updated packet" }),
    );
    await expect(
      canvas.getByRole("radio", { name: "Clear and fair" }),
    ).not.toBeChecked();
    await expect(
      canvas.getByRole("button", { name: "Save review" }),
    ).toBeDisabled();
    await expect(canvas.getByLabelText("Optional note")).toHaveValue(
      "My draft survives",
    );
    await userEvent.click(
      canvas.getByRole("radio", { name: "Leave unresolved" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Save review" }));
    await expect(await canvas.findByRole("status")).toHaveTextContent(
      "Saved as unresolved",
    );
    await expect(args.respond).toHaveBeenCalledWith({
      id: entry._id,
      expectedRevision: 1,
      decision: "unresolved",
      note: "My draft survives",
    });
  },
};

function UpdatingDuringSave() {
  const [revision, setRevision] = useState(0);
  const [finish, setFinish] = useState<(() => void) | null>(null);
  return (
    <>
      <button onClick={() => setRevision(1)}>Receive revised packet</button>
      <button disabled={!finish} onClick={() => finish?.()}>
        Complete earlier save
      </button>
      <ReviewForm
        entry={{ ...entry, revision }}
        respond={() => new Promise<void>((resolve) => setFinish(() => resolve))}
      />
    </>
  );
}
export const RevisionDuringSave: Story = {
  render: () => <UpdatingDuringSave />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("radio", { name: "Clear and fair" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Save review" }));
    await userEvent.click(
      canvas.getByRole("button", { name: "Receive revised packet" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "I’ve read the updated packet" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Complete earlier save" }),
    );
    await expect(
      canvas.getByRole("button", { name: "Save review" }),
    ).toBeDisabled();
    await expect(
      canvas.queryByText("Saved as reviewed."),
    ).not.toBeInTheDocument();
  },
};
