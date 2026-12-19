import { describe, it, expect, vi } from "vitest";
import { createSignal } from "solid-js";
import { render, fireEvent } from "@solidjs/testing-library";
import { RolePayRow, GroupPayRow } from "./index";

const k = (v: number) => `$${Math.round(v / 1000)}k`;

describe("RolePayRow", () => {
  it("draws the name, a pay slider, the amount and the heads stepper", () => {
    const onHeads = vi.fn();
    const { getByLabelText, container } = render(() => (
      <RolePayRow name="Field tech" value={71_000} range={[60_000, 80_000]} format={k} amount="$71k" heads={2} onHeads={onHeads} onType={() => {}} />
    ));
    expect(container.textContent).toContain("Field tech");
    expect(container.querySelector(".sui-pay-slider")).not.toBeNull();
    fireEvent.click(getByLabelText("One more head in Field tech"));
    expect(onHeads).toHaveBeenCalledWith(3);
  });

  it("takes the changed fill and shows the delta when changed", () => {
    const { container } = render(() => (
      <RolePayRow name="Ana" value={63_000} saved={59_000} range={[55_000, 70_000]} format={k} amount="$63k" delta="+4k" heads={1} changed />
    ));
    expect(container.querySelector("[data-changed]")).not.toBeNull();
    expect(container.textContent).toContain("+4k");
  });
});

describe("RolePayRow badges", () => {
  it("draws each badge as a TagPill after the name, and none when absent", () => {
    const { container } = render(() => (
      <>
        <RolePayRow name="Field tech" value={71_000} range={[60_000, 80_000]} format={k} amount="$71k" heads={2} badges={["New"]} />
        <RolePayRow name="Ana" value={63_000} range={[55_000, 70_000]} format={k} amount="$63k" heads={1} />
      </>
    ));
    const [withBadge, without] = [...container.querySelectorAll("[data-pay-row]")];
    expect(withBadge?.querySelectorAll(".sui-tag-pill").length).toBe(1);
    expect(withBadge?.textContent).toContain("New");
    expect(without?.querySelectorAll(".sui-tag-pill").length).toBe(0);
  });
});

describe("RolePayRow frame", () => {
  // A drag holds pointer capture on the slider's handle. Swapping the row's
  // frame when it turns changed re-parented the handle, the browser dropped
  // the capture, and the drag stuck on its first move (owner, 2026-12-18).
  it("keeps the same slider element when the row turns changed, struck and back", () => {
    const [changed, setChanged] = createSignal(false);
    const [struck, setStruck] = createSignal(false);
    const { container } = render(() => (
      <RolePayRow name="Ana" value={63_000} range={[55_000, 70_000]} format={k} amount="$63k" heads={1} changed={changed()} struck={struck()} />
    ));
    const slider = container.querySelector(".sui-pay-slider");
    setChanged(true);
    expect(container.querySelector("[data-changed]")).not.toBeNull();
    setStruck(true);
    expect(container.querySelector("[data-struck]")).not.toBeNull();
    setStruck(false);
    setChanged(false);
    expect(container.querySelector("[data-changed]")).toBeNull();
    expect(container.querySelector(".sui-pay-slider")).toBe(slider);
    expect(slider?.isConnected).toBe(true);
  });
});

describe("GroupPayRow", () => {
  it("toggles open from its name and draws a read-only bar", () => {
    const onToggle = vi.fn();
    const { getByLabelText, container } = render(() => (
      <GroupPayRow name="Office" value={65_000} range={[55_000, 75_000]} format={k} amount="$65k" heads={1} onToggle={onToggle} />
    ));
    fireEvent.click(getByLabelText("Open Office"));
    expect(onToggle).toHaveBeenCalled();
    expect(container.querySelector(".sui-pay-slider--bar")).not.toBeNull();
  });
});

describe("PayRow heads column", () => {
  it("fits its text on a row with no stepper, so the bar gets the room", () => {
    const { container } = render(() => (
      <>
        <GroupPayRow name="Crew" value={65_000} range={[55_000, 75_000]} format={k} amount="$65k" heads={15} />
        <RolePayRow name="Ana" value={63_000} range={[55_000, 70_000]} format={k} amount="$63k" heads={1} onHeads={() => {}} />
      </>
    ));
    const [group, role] = [...container.querySelectorAll<HTMLElement>("[data-heads]")];
    expect(group?.style.width).toBe("");
    expect(group?.textContent).toBe("15");
    expect(role?.style.width).toBe("64px");
  });
});
