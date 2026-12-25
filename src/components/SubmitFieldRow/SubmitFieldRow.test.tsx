import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SubmitOutcome } from "../../internal/submission";
import { SubmitFieldRow } from "./SubmitFieldRow";

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Who is it for?" });
const button = () => screen.getByRole<HTMLButtonElement>("button");
const type = (value: string) => fireEvent.input(field(), { target: { value } });
const line = () =>
  [...document.querySelectorAll<HTMLElement>(".sui-swap > div")].find(
    (el) => !(el as HTMLElement & { inert?: boolean }).inert && el.closest("button") === null,
  )?.textContent;

const draw = (answer: SubmitOutcome = { kind: "done" }) => {
  const onSubmit = vi.fn(async (_: string) => answer);
  render(() => (
    <SubmitFieldRow
      label="Who is it for?"
      hint="It works once."
      action="Invite"
      check={(text) => (text.length > 5 ? "Too long." : undefined)}
      onSubmit={onSubmit}
    />
  ));
  return onSubmit;
};

afterEach(cleanup);

describe("SubmitFieldRow", () => {
  it("has its button off while the text is blank or fails the check", () => {
    const onSubmit = draw();
    expect(button().disabled).toBe(true);
    type("   ");
    expect(button().disabled).toBe(true);
    expect(line()).toBe("It works once.");
    type("Anastasia");
    expect(button().disabled).toBe(true);
    expect(line()).toBe("Too long.");
    expect(field().getAttribute("aria-invalid")).toBe("true");
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("sends the trimmed text on Enter, and is empty again", async () => {
    const onSubmit = draw();
    type(" Ana ");
    fireEvent.keyDown(field(), { key: "Enter" });
    await settle();
    expect(onSubmit.mock.calls).toEqual([["Ana"]]);
    expect(field().value).toBe("");
    expect(screen.queryByText(/done/i)).toBeNull();
  });

  it("holds the focus on the row when the button that had it goes off", async () => {
    draw();
    type("Ana");
    button().focus();
    fireEvent.click(button());
    await settle();
    expect(document.activeElement).toBe(screen.getByRole("group", { name: "Who is it for?" }));
  });

  it("keeps the text and gives the reason when it is refused, until the next edit", async () => {
    draw({ kind: "refused", reason: "That name is taken." });
    type("Ana");
    fireEvent.click(button());
    await settle();
    expect(field().value).toBe("Ana");
    expect(line()).toBe("That name is taken.");
    expect(button().disabled).toBe(false);
    type("Bo");
    expect(line()).toBe("It works once.");
  });
});
