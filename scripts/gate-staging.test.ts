// @vitest-environment node
import { describe, expect, it } from "vitest";
import { incremental, stageResult } from "./gate-staging.mjs";

describe("incremental", () => {
  it("adds the flags to tsc, and passes them through npm", () => {
    expect(incremental(["npx", "tsc", "--noEmit"], "s").join(" ")).toBe("npx tsc --noEmit --incremental --tsBuildInfoFile s");
    expect(incremental(["npm", "run", "typecheck:dev"], "s").join(" ")).toBe(
      "npm run typecheck:dev -- --incremental --tsBuildInfoFile s",
    );
  });
});

describe("stageResult", () => {
  const row = { stage: { name: "typecheck" }, mode: "full" };
  const part = (label: string, status: number) => ({ label, status, seconds: 1 });

  it("passes when every part passes, with each time", () => {
    expect(stageResult(row, [part("a", 0), part("b", 0)])).toMatchObject({ state: "passed", note: "a 1.0s, b 1.0s" });
  });

  it("fails when one part fails, and names it", () => {
    expect(stageResult(row, [part("a", 0), part("b", 2)])).toMatchObject({ state: "FAILED", note: "b failed" });
  });
});
