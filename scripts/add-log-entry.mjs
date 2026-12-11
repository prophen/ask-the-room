import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const filename = process.argv[2];
if (!filename)
  throw new Error("Usage: npm run log:add -- docs/entries/entry.json");
const entry = JSON.parse(readFileSync(filename, "utf8"));
execFileSync(
  "npx",
  [
    "convex",
    "run",
    "--component",
    "buildLog",
    "entries:add",
    JSON.stringify(entry),
  ],
  { stdio: "inherit" },
);
