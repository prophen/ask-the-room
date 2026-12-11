import { defineConfig, mergeConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import viteConfig from "./vite.config.ts";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: "unit",
            include: ["convex/**/*.test.ts", "src/**/*.test.ts"],
          },
        },
        {
          extends: true,
          plugins: [storybookTest({ configDir: ".storybook" })],
          test: {
            name: "storybook",
            browser: {
              enabled: true,
              headless: true,
              provider: playwright({
                contextOptions: { locale: "en-US", timezoneId: "UTC" },
              }),
              instances: [
                {
                  browser:
                    process.env.TEST_BROWSER === "firefox"
                      ? "firefox"
                      : process.env.TEST_BROWSER === "webkit"
                        ? "webkit"
                        : "chromium",
                },
              ],
            },
          },
        },
      ],
    },
  }),
);
