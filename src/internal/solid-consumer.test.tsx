// What an app does: plain Solid 2 signals, not the compatibility file's. Their
// setters refuse a write under an owner, so a callback the library calls from
// setup or mount work must have none.
import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "./solid-compat";
import { flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Combobox, type ComboboxOption } from "../components/Combobox";
import { LevelsTimeline } from "../components/LevelsTimeline";
import { ScrubChart } from "../components/ScrubChart";
import { dailyCells } from "../components/DateAxis";
import { ThemedNumberInput } from "../components/ThemedNumberInput";
import { typeText } from "../test-utils";

afterEach(() => vi.restoreAllMocks());

const boxed = () =>
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 640, 300));

describe("an app's own signals", () => {
  it("takes a write from a callback called at mount", () => {
    boxed();
    const [width, setWidth] = createSignal(0);
    const cells = dailyCells(new Date("2026-05-01T00:00:00Z"), new Date("2026-05-31T00:00:00Z"));
    render(() => (
      <ScrubChart
        cells={cells}
        selected={3}
        onScrub={() => {}}
        onChartWidthChange={setWidth}
        renderCell={(cell) => <span>{cell.start.getUTCDate()}</span>}
        renderChart={() => <svg />}
      />
    ));
    flush();
    expect(width()).toBe(640);
  });

  it("mounts a chart that measures itself", () => {
    boxed();
    const domain: [Date, Date] = [new Date("2026-01-01"), new Date("2026-12-31")];
    const { container } = render(() => (
      <LevelsTimeline levels={[{ id: "a", label: "A", value: 1, points: [] }]} mutations={[]} domain={domain} />
    ));
    flush();
    expect(container.querySelector("svg")).toBeTruthy();
  });

  it("types into a controlled number field", () => {
    const [value, setValue] = createSignal<number | undefined>(undefined);
    const { container } = render(() => <ThemedNumberInput name="n" value={value} onChange={setValue} />);
    const input = container.querySelector("input.sui-number-input__input") as HTMLInputElement;
    input.focus();
    typeText(input, "1250");
    flush();
    expect(input.value).toBe("1250");
    expect(value()).toBe(1250);
  });

  it("picks from a controlled combobox", async () => {
    const [options] = createSignal<ComboboxOption[]>([{ value: "a", label: "Alpha" }]);
    const [value, setValue] = createSignal<ComboboxOption | null>(null);
    const { container } = render(() => <Combobox options={options} value={value} onChange={setValue} />);
    const input = container.querySelector("input.sui-combobox__input") as HTMLInputElement;
    fireEvent.click(container.querySelector(".sui-combobox__trigger")!);
    fireEvent.input(input, { target: { value: "Al" } });
    await new Promise((resolve) => queueMicrotask(() => resolve(null)));
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    flush();
    expect(value()?.value).toBe("a");
  });
});
