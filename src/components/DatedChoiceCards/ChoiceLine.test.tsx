import { fireEvent, render, screen } from "@solidjs/testing-library";
import { expect, it, vi } from "vitest";
import { ChoiceLine } from "./ChoiceLine";
import { ChoiceMark } from "./DatedChoiceCardsParts";

it("says why it can't be pressed, to the keyboard too", async () => {
  const onPress = vi.fn();
  render(() => (
    <ChoiceLine
      choice={{ id: "a", name: "New laptop", excludes: [], editable: true }}
      words="New laptop, Always, Alex"
      shape="square"
      replaces={[]}
      target={{ kind: "closed", hint: "Open a plan first" }}
      onPress={onPress}
      onEdit={() => {}}
      onDelete={() => {}}
    />
  ));
  const line = screen.getByRole("button", { name: "New laptop, Always, Alex" });
  fireEvent.focus(line);
  await screen.findByText("Open a plan first");
  fireEvent.click(line);
  expect(onPress).not.toHaveBeenCalled();
});

it("leaves the mark to the eye: the button says what is in", () => {
  const { container } = render(() => <ChoiceMark shape="circle" filled />);
  expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  expect(container.querySelector(".sui-choice-mark--filled")).not.toBeNull();
});
