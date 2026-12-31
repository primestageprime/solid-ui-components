import type { JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@solidjs/testing-library";
import { PopoverTooltip } from "./PopoverTooltip";
import { Tooltip } from "./Tooltip";

const box = () => document.querySelector(".sui-tooltip__content");
const popover = () => document.querySelector(".sui-popover-tooltip__content");

const EMPTY: readonly (readonly [string, () => JSX.Element])[] = [
  ["undefined", () => undefined],
  ["null", () => null],
  ["false", () => false],
  ["an empty string", () => ""],
  ["blanks", () => "  \n"],
  ["an empty list", () => []],
  ["a fragment of nothing", () => <>{undefined}{""}</>],
  ["a Show that is off", () => <Show when={false}>words</Show>],
];

describe("a tooltip with nothing to say", () => {
  it.each(EMPTY)("shows no box for %s, as a value or an accessor", (_, empty) => {
    const { container } = render(() => (
      <>
        <Tooltip content={empty()} open>value</Tooltip>
        <Tooltip content={empty} open>accessor</Tooltip>
      </>
    ));
    expect(box()).toBeNull();
    for (const trigger of container.querySelectorAll("button"))
      expect(trigger.hasAttribute("aria-describedby")).toBe(false);
  });

  it.each(EMPTY)("a tapped popover shows no box for %s", (_, empty) => {
    const { container } = render(() => <PopoverTooltip content={empty()}>t</PopoverTooltip>);
    fireEvent.click(container.querySelector("button")!);
    expect(popover()).toBeNull();
  });

  it("shows 0, which is a figure", () => {
    render(() => <Tooltip content={0} open>t</Tooltip>);
    expect(box()?.textContent).toBe("0");
  });

  it("follows content that comes and goes while open, and keeps the trigger", () => {
    const [hint, setHint] = createSignal<string>();
    const { container } = render(() => <Tooltip content={hint()} open>t</Tooltip>);
    const trigger = container.querySelector("button");
    expect(box()).toBeNull();
    setHint("Nothing to save");
    expect(box()?.textContent).toBe("Nothing to save");
    setHint(undefined);
    expect(box()).toBeNull();
    expect(container.querySelector("button")).toBe(trigger);
  });

  it("builds the content once, and only when open", () => {
    const build = vi.fn(() => <b>rich</b>);
    const [open, setOpen] = createSignal(false);
    render(() => <Tooltip content={build} open={open()}>t</Tooltip>);
    expect(build).not.toHaveBeenCalled();
    setOpen(true);
    expect(box()?.textContent).toBe("rich");
    expect(build).toHaveBeenCalledTimes(1);
  });
});
