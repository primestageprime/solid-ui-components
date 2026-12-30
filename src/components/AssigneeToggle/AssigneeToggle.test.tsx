import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import { type AssigneeState, AssigneeToggle } from ".";

describe("AssigneeToggle", () => {
  it("goes off, asked, accepted, off, and each state is spoken and drawn in text or shape", () => {
    const [state, setState] = createSignal<AssigneeState>("off");
    const { getByRole } = render(() => <AssigneeToggle name="Adlai" state={state()} onChange={setState} />);
    const button = getByRole("button");
    const seen = () => [button.getAttribute("aria-label"), button.getAttribute("aria-pressed"), button.textContent];
    const steps = [seen()];
    for (let i = 0; i < 3; i++) {
      fireEvent.click(button);
      steps.push(seen());
    }
    expect(steps).toEqual([
      ["Adlai, off", "false", "Adlai"],
      ["Adlai, asked", "mixed", "Adlai?"],
      ["Adlai, accepted", "true", "Adlai"],
      ["Adlai, off", "false", "Adlai"],
    ]);
  });

  it("does nothing while disabled", () => {
    const onChange = vi.fn();
    const { getByRole } = render(() => <AssigneeToggle name="Sara" state="off" onChange={onChange} disabled />);
    fireEvent.click(getByRole("button"));
    expect(onChange).not.toHaveBeenCalled();
  });
});
