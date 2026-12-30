// The money axis over the REAL marks and strategy: dollars inside, whole cents
// out, and a reset when the dataset changes.
import { createRoot } from "solid-js";
import { createSignal } from "../internal/solid-compat";
import { describe, expect, it } from "vitest";
import type { FitDomain } from "./createAxisWaterMarks";
import { createCentsYAxis } from "./createCentsYAxis";

const setup = (first: FitDomain | null) =>
  createRoot((dispose) => {
    const [state, setState] = createSignal({ fit: first, id: "a" });
    const y = createCentsYAxis(
      () => state().fit,
      () => state().id,
    );
    return { y, setState, dispose };
  });

/** The marks ease a fall over some frames: wait until it lands. */
const settled = () => new Promise((resolve) => setTimeout(resolve, 600));

describe("createCentsYAxis", () => {
  it("runs the strategy in dollars and draws whole cents", () => {
    const { y, dispose } = setup({ min: -1_050, max: 123_457 });
    expect(y.axis.domain()).toEqual([-10.5, 1234.57]);
    expect(y.domainCents()).toEqual([-1_050, 123_457]);
    y.axis.setLock([0.004, 19.999]);
    expect(y.domainCents()).toEqual([0, 2_000]);
    dispose();
  });

  it("is null until something is fitted", () => {
    const { y, setState, dispose } = setup(null);
    expect(y.domainCents()).toBeNull();
    setState({ fit: { min: 0, max: 500 }, id: "a" });
    expect(y.domainCents()).toEqual([0, 500]);
    dispose();
  });

  it("holds a fall on the same dataset and drops it on a new one", async () => {
    const { y, setState, dispose } = setup({ min: 0, max: 100_000 });
    setState({ fit: { min: 0, max: 40_000 }, id: "a" });
    await settled();
    expect(y.domainCents()).toEqual([0, 100_000]);
    setState({ fit: { min: 0, max: 40_000 }, id: "b" });
    await settled();
    expect(y.domainCents()).toEqual([0, 40_000]);
    dispose();
  });

  it("keeps a lock when the dataset changes", async () => {
    const { y, setState, dispose } = setup({ min: 0, max: 100_000 });
    y.axis.setLock([0, 700]);
    setState({ fit: { min: 0, max: 40_000 }, id: "b" });
    await settled();
    expect(y.domainCents()).toEqual([0, 70_000]);
    dispose();
  });
});
