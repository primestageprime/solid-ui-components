import { cleanup, render } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, expect, it } from "vitest";
import { AttentionRing } from "./index";

afterEach(cleanup);

it("rings only while active, and takes the control's corner radius", () => {
  const [active, setActive] = createSignal(true);
  const { getByText } = render(() => (
    <AttentionRing active={active()}>
      <button type="button" style={{ "border-top-left-radius": "3px" }}>
        Add
      </button>
    </AttentionRing>
  ));
  const ring = getByText("Add").parentElement!;
  expect(ring.classList.contains("sui-attention-ring--on")).toBe(true);
  expect(ring.style.getPropertyValue("--sui-attention-radius")).toBe("3px");
  setActive(false);
  expect(ring.classList.contains("sui-attention-ring--on")).toBe(false);
});
