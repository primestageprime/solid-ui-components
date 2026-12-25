import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, expect, it } from "vitest";
import { CaptionedField, FieldBlock, FieldFlow } from "./index";

afterEach(cleanup);

it("shows the caption, the control, the hint and the error, in that order", () => {
  const { container, getByRole } = render(() => (
    <FieldFlow>
      <CaptionedField
        caption="Day"
        hint="Of each month"
        error="Pick a day"
        data-kind-field="day"
      >
        <input />
      </CaptionedField>
    </FieldFlow>
  ));
  const field = container.querySelector("[data-kind-field=day]")!;
  expect(field.textContent).toBe("DayOf each monthPick a day");
  expect(field.children[1]!.tagName).toBe("INPUT");
  expect(getByRole("alert").textContent).toBe("Pick a day");
});

it("draws no empty line for a hint or an error it does not have", () => {
  const { container } = render(() => (
    <FieldBlock>
      <CaptionedField caption="Day" data-field>
        <input />
      </CaptionedField>
    </FieldBlock>
  ));
  expect(container.querySelector("[data-field]")!.children).toHaveLength(2);
});
