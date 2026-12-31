import { fireEvent, render, screen } from "@solidjs/testing-library";
import { expect, it, vi } from "vitest";
import { ChoiceLine } from "./ChoiceLine";
import type { ChoiceTarget } from "./types";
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

const Line = (props: { target: ChoiceTarget }) => (
  <ChoiceLine
    choice={{ id: "a", name: "New laptop", excludes: [], editable: true, about: () => "From the books" }}
    words="New laptop"
    shape="square"
    replaces={[]}
    target={props.target}
    onPress={() => {}}
    onEdit={() => {}}
    onDelete={() => {}}
  />
);

it("says more about the choice where it can be pressed", async () => {
  render(() => <Line target={{ kind: "open", chosen: new Set() }} />);
  fireEvent.focus(screen.getByRole("button", { name: "New laptop" }));
  await screen.findByText("From the books");
});

it("says more about it where it can't be pressed too, and then why not", async () => {
  render(() => <Line target={{ kind: "closed", hint: "Open a plan first" }} />);
  fireEvent.focus(screen.getByRole("button", { name: "New laptop" }));
  await screen.findByText("Open a plan first");
  expect(document.body.textContent).toContain("From the books");
});

it("leaves the mark to the eye: the button says what is in", () => {
  const { container } = render(() => <ChoiceMark shape="circle" filled />);
  expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  expect(container.querySelector(".sui-choice-mark--filled")).not.toBeNull();
});
