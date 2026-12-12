/// <reference lib="dom" />
import type { Preview } from "@storybook/react-vite";
import "../src/index.css";
import { expect } from "storybook/test";

const preview: Preview = {
  afterEach: async ({ canvasElement }) => {
    // Page grids belong to the page, never inside its content column.
    // Axe and control interactions do not catch this visual regression.
    await expect(canvasElement.querySelectorAll(".record .row")).toHaveLength(
      0,
    );
  },
  parameters: {
    layout: "fullscreen",
    a11y: { test: "error" },
    chromatic: { viewports: [375, 1280] },
  },
};

export default preview;
