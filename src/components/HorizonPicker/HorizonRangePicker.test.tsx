import { afterEach, describe, it, expect, vi } from "vitest";
import { createSignal } from "../../internal/solid-compat";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { type HorizonDays, HorizonRangePicker, createHorizonRangePicker } from "./index";

const day = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);
const START = day("2027-01-01");
const CASES: readonly (readonly [HorizonDays, string])[] = [
  [91, "2027-01-01 – 2027-04-01"],
  [182, "2027-01-01 – 2027-07-01"],
  [365, "2027-01-01 – 2027-12-31"],
  [730, "2027-01-01 – 2028-12-30"],
];

const texts = (root: Element, selector: string): (string | null)[] =>
  [...root.querySelectorAll(selector)].map((n) => n.textContent);
/** The dates a reader sees: the text outside every reserved copy. */
const shownDates = (root: Element) =>
  [...root.querySelectorAll(".sui-reserved-width span[aria-hidden]:not([inert])")]
    .filter((n) => !n.closest("[inert]"))
    .map((n) => n.textContent);
/** The dates a screen reader says. */
const spokenDates = (root: Element) =>
  [...root.querySelectorAll(".sui-sr-only")]
    .filter((n) => !n.closest("[inert]"))
    .map((n) => n.textContent);

/** jsdom's matchMedia never matches. This one answers a `max-width` query for a
 *  screen of this width, and the returned function changes the width. */
const originalMatchMedia = window.matchMedia;
const mockScreen = (firstWidth: number): ((width: number) => void) => {
  const listeners = new Map<(e: MediaQueryListEvent) => void, string>();
  const matches = (query: string, width: number) =>
    width <= Number(/max-width: ([\d.]+)px/.exec(query)?.[1] ?? -1);
  window.matchMedia = ((query: string) =>
    ({
      matches: matches(query, firstWidth),
      media: query,
      addEventListener: (_: string, l: (e: MediaQueryListEvent) => void) => listeners.set(l, query),
      removeEventListener: (_: string, l: (e: MediaQueryListEvent) => void) => listeners.delete(l),
    }) as unknown as MediaQueryList) as typeof window.matchMedia;
  return (width) => {
    for (const [l, query] of [...listeners]) l({ matches: matches(query, width) } as MediaQueryListEvent);
  };
};
afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe("HorizonRangePicker", () => {
  it.each(CASES)("shows the dates of %i days, and says one range", (days, text) => {
    const { container } = render(() => (
      <HorizonRangePicker start={START} value={days} onChange={() => {}} />
    ));
    expect(shownDates(container)).toEqual([text]);
    expect(spokenDates(container)).toHaveLength(1);
  });

  it("keeps room for the dates of every option, from the current start", () => {
    const [start, setStart] = createSignal(START);
    const { container } = render(() => (
      <HorizonRangePicker start={start()} value={365} onChange={() => {}} />
    ));
    const reserved = () => texts(container, "[inert] span[aria-hidden]");
    expect(new Set(reserved())).toEqual(new Set(CASES.map(([, text]) => text)));
    setStart(day("2027-02-01"));
    expect(reserved()).toContain("2027-02-01 – 2029-01-30");
  });

  it("emits the chosen horizon in days", () => {
    const onChange = vi.fn();
    const { getByRole } = render(() => (
      <HorizonRangePicker start={START} value={365} onChange={onChange} />
    ));
    fireEvent.click(getByRole("radio", { name: "2y" }));
    expect(onChange.mock.calls).toEqual([[730]]);
  });

  it("moves the last day when the value changes", () => {
    const [days, setDays] = createSignal<HorizonDays>(365);
    const { container, getByRole } = render(() => (
      <HorizonRangePicker start={START} value={days()} onChange={setDays} />
    ));
    expect(spokenDates(container)).toEqual(["January 1, 2027 to December 31, 2027"]);
    fireEvent.click(getByRole("radio", { name: "3m" }));
    expect(shownDates(container)).toEqual(["2027-01-01 – 2027-04-01"]);
    expect(spokenDates(container)).toEqual(["January 1, 2027 to April 1, 2027"]);
  });

  it("reads — for an invalid start", () => {
    const { container } = render(() => (
      <HorizonRangePicker start={new Date("not a date")} value={365} onChange={() => {}} />
    ));
    expect(shownDates(container)).toEqual(["—"]);
  });

  it("createHorizonRangePicker locks other words and lengths", () => {
    const WeekPicker = createHorizonRangePicker({
      label: "Look ahead",
      options: [
        { days: 7, label: "1w" },
        { days: 14, label: "2w" },
      ],
    });
    const { container, getAllByRole } = render(() => (
      <WeekPicker start={day("2027-01-05")} value={7} onChange={() => {}} />
    ));
    expect(getAllByRole("radio").map((r) => r.textContent)).toEqual(["1w", "2w"]);
    expect(shownDates(container)).toEqual(["2027-01-05 – 2027-01-11"]);
  });
});

describe("HorizonRangePicker's four forms", () => {
  const trigger = () => screen.getByRole("button", { name: /Horizon/ });
  const shown = () => trigger().querySelector("[id$=value]")?.textContent;
  const open = async () => {
    fireEvent.keyDown(trigger(), { key: "Enter" });
    await screen.findByRole("listbox");
  };
  const rows = () => screen.getAllByRole("option").map((o) => o.textContent);
  const LENGTHS = ["3m", "6m", "1y", "2y"];
  const DATED = LENGTHS.map((length, i) => `${length} · ${CASES[i][1]}`);

  it.each([
    [1280, true],
    [768, true],
    [767, false],
    [600, false],
  ])("at %ipx is the buttons and the dates, with the caption: %s", (width, caption) => {
    mockScreen(width);
    const { container } = render(() => (
      <HorizonRangePicker start={START} value={365} onChange={() => {}} />
    ));
    expect(screen.queryByText("Horizon") !== null).toBe(caption);
    screen.getByRole("radiogroup", { name: "Horizon" });
    expect(screen.getAllByRole("radio").map((r) => r.textContent)).toEqual(LENGTHS);
    expect(shownDates(container)).toEqual(["2027-01-01 – 2027-12-31"]);
  });

  it.each([
    [599, "small", "1y · 2027-01-01 – 2027-12-31", DATED],
    [380, "small", "1y · 2027-01-01 – 2027-12-31", DATED],
    [379, "extra small", "1y", LENGTHS],
    [320, "extra small", "1y", LENGTHS],
  ] as const)("at %ipx is %s: one drop-down that shows %s", async (width, _, text, options) => {
    mockScreen(width);
    const onChange = vi.fn();
    const { container } = render(() => (
      <HorizonRangePicker start={START} value={365} onChange={onChange} />
    ));
    expect(screen.queryByRole("radiogroup")).toBeNull();
    expect(container.querySelector(".sui-reserved-width")).toBeNull();
    expect(document.body.textContent).not.toContain("Horizon");
    if (text === "1y") expect(document.body.textContent).not.toMatch(/202\d-/);
    expect(shown()).toBe(text);
    await open();
    expect(rows()).toEqual(options);
    fireEvent.keyDown(screen.getByRole("option", { name: /^2y/ }), { key: "Enter" });
    expect(onChange.mock.calls).toEqual([[730]]);
  });

  it("follows the start in the small form, and reads — for an invalid one", async () => {
    mockScreen(390);
    const [start, setStart] = createSignal(day("2027-05-12"));
    render(() => <HorizonRangePicker start={start()} value={365} onChange={() => {}} />);
    expect(shown()).toBe("1y · 2027-05-12 – 2028-05-10");
    await open();
    expect(rows()[0]).toBe("3m · 2027-05-12 – 2027-08-10");
    setStart(new Date("not a date"));
    expect(shown()).toBe("1y · —");
    expect(rows()).toEqual(LENGTHS.map((length) => `${length} · —`));
  });

  it("changes form with the screen, and ends the hover when the buttons go", () => {
    const setWidth = mockScreen(1280);
    const onHoverChange = vi.fn();
    render(() => (
      <HorizonRangePicker start={START} value={365} onChange={() => {}} onHoverChange={onHoverChange} />
    ));
    const buttons = screen.getByRole("radiogroup");
    const picked = screen.getByRole("radio", { name: "1y" });
    picked.focus();
    fireEvent.pointerEnter(buttons);
    // The caption goes, and the buttons stay the same ones.
    setWidth(700);
    expect(screen.queryByText("Horizon")).toBeNull();
    expect(screen.getByRole("radiogroup")).toBe(buttons);
    expect(document.activeElement).toBe(picked);
    expect(onHoverChange.mock.calls).toEqual([[true]]);
    setWidth(390);
    expect(shown()).toBe("1y · 2027-01-01 – 2027-12-31");
    expect(onHoverChange.mock.calls).toEqual([[true], [false]]);
    setWidth(360);
    expect(shown()).toBe("1y");
    setWidth(1280);
    expect(screen.getByRole("radio", { name: "1y" }).getAttribute("aria-checked")).toBe("true");
  });
});
