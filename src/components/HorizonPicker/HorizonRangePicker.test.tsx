import { afterEach, describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { type HorizonDays, HorizonRangePicker, createHorizonRangePicker } from "./index";
import { HORIZON_DROPDOWN_QUERY } from "./HorizonRangePicker";

const day = (iso: string): Date => new Date(`${iso}T00:00:00.000Z`);
const START = day("2027-01-01");
const CASES: readonly (readonly [HorizonDays, string])[] = [
  [91, "Jan 1 – Apr 1 ’27"],
  [182, "Jan 1 – Jul 1 ’27"],
  [365, "Jan–Dec 2027"],
  [730, "Jan 1 ’27 – Dec 30 ’28"],
];

const texts = (root: Element, selector: string): (string | null)[] =>
  [...root.querySelectorAll(selector)].map((n) => n.textContent);
/** The dates a reader sees: the short text outside every reserved copy. */
const shownDates = (root: Element) =>
  [...root.querySelectorAll(".sui-reserved-width span[aria-hidden]:not([inert])")]
    .filter((n) => !n.closest("[inert]"))
    .map((n) => n.textContent);
/** The dates a screen reader says. */
const spokenDates = (root: Element) =>
  [...root.querySelectorAll(".sui-sr-only")]
    .filter((n) => !n.closest("[inert]"))
    .map((n) => n.textContent);

/** jsdom's matchMedia never matches. This one answers the small-screen query,
 *  and the returned function changes the answer. */
const originalMatchMedia = window.matchMedia;
const mockScreen = (startsSmall: boolean): ((small: boolean) => void) => {
  const listeners = new Set<(e: MediaQueryListEvent) => void>();
  window.matchMedia = ((query: string) =>
    ({
      matches: startsSmall && query === HORIZON_DROPDOWN_QUERY,
      media: query,
      addEventListener: (_: string, l: (e: MediaQueryListEvent) => void) => {
        if (query === HORIZON_DROPDOWN_QUERY) listeners.add(l);
      },
      removeEventListener: (_: string, l: (e: MediaQueryListEvent) => void) => listeners.delete(l),
    }) as unknown as MediaQueryList) as typeof window.matchMedia;
  return (small) => {
    for (const l of listeners) l({ matches: small } as MediaQueryListEvent);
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
    expect(reserved()).toContain("Feb 1 ’27 – Jan 30 ’29");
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
    expect(shownDates(container)).toEqual(["Jan 1 – Apr 1 ’27"]);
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
    expect(shownDates(container)).toEqual(["Jan 5–11 ’27"]);
  });
});

describe("HorizonRangePicker on a small screen", () => {
  it("is a drop-down named Horizon, with no drawn label and the dates beside it", async () => {
    mockScreen(true);
    const onChange = vi.fn();
    const { container } = render(() => (
      <HorizonRangePicker start={START} value={365} onChange={onChange} />
    ));
    expect(screen.queryByRole("radiogroup")).toBeNull();
    expect(document.body.textContent).not.toContain("Horizon");
    expect(shownDates(container)).toEqual(["Jan–Dec 2027"]);

    fireEvent.keyDown(screen.getByRole("button", { name: /Horizon/ }), { key: "Enter" });
    await screen.findByRole("listbox");
    fireEvent.keyDown(screen.getByRole("option", { name: "2y" }), { key: "Enter" });
    expect(onChange.mock.calls).toEqual([[730]]);
  });

  it("ends the hover when the buttons become the drop-down", () => {
    const setSmall = mockScreen(false);
    const onHoverChange = vi.fn();
    const { getByRole, queryByRole } = render(() => (
      <HorizonRangePicker start={START} value={365} onChange={() => {}} onHoverChange={onHoverChange} />
    ));
    fireEvent.pointerEnter(getByRole("radiogroup"));
    setSmall(true);
    expect(queryByRole("radiogroup")).toBeNull();
    expect(onHoverChange.mock.calls).toEqual([[true], [false]]);
    setSmall(false);
    expect(getByRole("radio", { name: "1y" }).getAttribute("aria-checked")).toBe("true");
  });
});
