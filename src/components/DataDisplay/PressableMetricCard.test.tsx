// The card is one button to a keyboard and a screen reader. The corner button is for the pointer.
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "solid-js/web";
import { PressableMetricCard } from "./PressableMetricCard";

let dispose: (() => void) | null = null;
afterEach(() => {
  dispose?.();
  dispose = null;
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

const mount = (): { host: HTMLElement; presses: () => number } => {
  let presses = 0;
  const host = document.createElement("div");
  document.body.appendChild(host);
  dispose = render(
    () => (
      <PressableMetricCard
        data-test-tile=""
        label="Runway goal (6 mo)"
        value="3 months"
        hint="Change the runway goal"
        spokenHint="Change the runway goal: 6 months"
        onPress={() => {
          presses += 1;
        }}
      />
    ),
    host,
  );
  return { host, presses: () => presses };
};
const tileOf = (host: HTMLElement): HTMLElement =>
  host.querySelector<HTMLElement>("[data-test-tile]") as HTMLElement;
const editOf = (host: HTMLElement): HTMLButtonElement | null =>
  host.querySelector<HTMLButtonElement>("button[data-metric-edit]");
const pointer = (
  target: Element,
  type: "pointerenter" | "pointerleave",
): void => void target.dispatchEvent(new Event(type, { bubbles: false }));

describe("PressableMetricCard", () => {
  it("is a button to the keyboard and a screen reader", () => {
    const { host, presses } = mount();
    const tile = tileOf(host);
    expect(tile.getAttribute("role")).toBe("button");
    expect(tile.tabIndex).toBe(0);
    expect(tile.getAttribute("aria-label")).toBe(
      "Change the runway goal: 6 months",
    );
    expect(tile.getAttribute("title")).toBe("Change the runway goal");
    tile.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    tile.dispatchEvent(
      new KeyboardEvent("keydown", { key: " ", bubbles: true }),
    );
    tile.dispatchEvent(
      new KeyboardEvent("keydown", { key: "a", bubbles: true }),
    );
    expect(presses()).toBe(2);
    tile.click();
    expect(presses()).toBe(3);
  });

  it("shows no button until the pointer is over the tile, and none after it leaves", () => {
    const { host } = mount();
    const tile = tileOf(host);
    const anchor = tile.parentElement as HTMLElement;
    expect(editOf(host)).toBeNull();
    pointer(anchor, "pointerenter");
    expect(editOf(host)).not.toBeNull();
    pointer(anchor, "pointerleave");
    expect(editOf(host)).toBeNull();
  });

  it("shows the button while the tile holds keyboard focus", () => {
    const { host } = mount();
    const tile = tileOf(host);
    tile.focus();
    expect(document.activeElement).toBe(tile);
    expect(editOf(host)).not.toBeNull();
    tile.blur();
    expect(editOf(host)).toBeNull();
  });

  it("the button is a real SUI button that does what the tile does", () => {
    const { host, presses } = mount();
    pointer(tileOf(host).parentElement as HTMLElement, "pointerenter");
    const edit = editOf(host) as HTMLButtonElement;
    expect(edit.tagName).toBe("BUTTON");
    expect(edit.className).toContain("sui-");
    expect(edit.getAttribute("title")).toBe("Change the runway goal");
    // The tile is the one button a keyboard and a screen reader meet.
    expect(edit.tabIndex).toBe(-1);
    expect(edit.getAttribute("aria-hidden")).toBe("true");
    edit.click();
    expect(presses()).toBe(1);
  });

  it("the button sits outside the tile, which is the same element with the same content shown or not", () => {
    const { host } = mount();
    const tile = tileOf(host);
    const before = tile.outerHTML;
    pointer(tile.parentElement as HTMLElement, "pointerenter");
    const edit = editOf(host) as HTMLButtonElement;
    expect(tileOf(host)).toBe(tile);
    expect(tile.outerHTML).toBe(before);
    expect(tile.contains(edit)).toBe(false);
    // SUI's corner overlay is out of the flow: it cannot move or resize the tile.
    expect((edit.parentElement as HTMLElement).style.position).toBe("absolute");
  });

  it("on a device that cannot hover the button is always shown", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === "(hover: none)",
      media: query,
    }));
    const { host } = mount();
    expect(editOf(host)).not.toBeNull();
  });
});
