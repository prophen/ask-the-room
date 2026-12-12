import { cpSync, mkdirSync, rmSync } from "node:fs";
const source = new URL("../../convex/components/buildLog/", import.meta.url);
const target = new URL("./convex/components/buildLog/", import.meta.url);
mkdirSync(new URL("./convex/components/", import.meta.url), {
  recursive: true,
});
cpSync(source, target, { recursive: true });
rmSync(new URL("./convex/components/buildLog/_generated/", import.meta.url), {
  recursive: true,
  force: true,
});
console.log(
  "Copied buildLog source; generated files will be recreated by convex dev.",
);
