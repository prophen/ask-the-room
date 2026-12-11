import { execFileSync } from "node:child_process";
import { expect, test } from "vitest";
// A separate process gives Date a reliable timezone independent of the test runner.
test("local closing times reject DST gaps and invalid dates, and select the first fold occurrence", () => {
  const output = execFileSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `
    import { parseLocalClosingTime as parse } from './src/localClosingTime.ts';
    console.log(JSON.stringify([
      Number.isNaN(parse('2027-03-14T02:30')),
      Number.isNaN(parse('2027-02-30T12:00')),
      Number.isNaN(parse('')),
      new Date(parse('2027-11-07T01:30')).toISOString(),
      new Date(parse('2027-03-14T03:30')).toISOString()
    ]));
  `,
    ],
    { env: { ...process.env, TZ: "America/Los_Angeles" }, encoding: "utf8" },
  );
  expect(JSON.parse(output)).toEqual([
    true,
    true,
    true,
    "2027-11-07T08:30:00.000Z",
    "2027-03-14T10:30:00.000Z",
  ]);
});
