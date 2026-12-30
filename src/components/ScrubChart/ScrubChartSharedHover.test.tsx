import { attrValue } from "../../internal/solid-compat";
// ScrubChart SHARED HOVER (owner, 2026-12-16): with `hover` and a `plotLock`, the
// chart reads out at the day another chart on the lock hovers.
import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { type Cell, dailyCells } from "../DateAxis";
import { createPlotLock } from "../Chart/plotLock";
import { ScrubChart } from "./ScrubChart";

const d = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);
const cells: Cell[] = dailyCells(d("2026-05-01"), d("2026-05-10"));

const mount = (lock: ReturnType<typeof createPlotLock>) =>
  render(() => (
    <ScrubChart
      cells={cells}
      yDomain={[0, 4]}
      plotLock={lock}
      hover
      chartHeight={200}
      renderChart={() => <svg />}
      renderCell={() => <div />}
      renderHoverOverlay={(c) => <span data-readout={attrValue(String(c.hoverIndex))} />}
    />
  ));

describe("ScrubChart shared hover", () => {
  it("reads out at the cell holding another chart's hovered day", () => {
    const lock = createPlotLock();
    const other = lock.joinHover();
    const { container } = mount(lock);
    expect(container.querySelector("[data-readout]")).toBeNull();
    other.publish(d("2026-05-04").getTime());
    expect(container.querySelector("[data-readout]")?.getAttribute("data-readout")).toBe("3");
    other.publish(undefined);
    expect(container.querySelector("[data-readout]")).toBeNull();
  });

  it("reads out nothing for a day outside its cells", () => {
    const lock = createPlotLock();
    const other = lock.joinHover();
    const { container } = mount(lock);
    other.publish(d("2026-06-01").getTime());
    expect(container.querySelector("[data-readout]")).toBeNull();
  });
});
