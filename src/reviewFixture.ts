import type { ComponentProps } from "react";
import type { LogEntry } from "./App";

// Synthetic fixtures only: stories never query or write the live build log.
export const entry: ComponentProps<typeof LogEntry>["entry"] = {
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
      "Synthetic fixture in src/reviewFixture.ts; no live data is used.",
    ],
    interpretation: "No cause is being asserted about the real application.",
    uncertainty: "This fixture does not establish that a real issue occurred.",
  },
};
