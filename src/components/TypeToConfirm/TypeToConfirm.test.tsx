import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SubmitOutcome } from "../../internal/submission";
import { TypeToConfirm } from "./TypeToConfirm";

const DONE: SubmitOutcome = { kind: "done" };
const BUSY: SubmitOutcome = { kind: "refused", reason: "A QuickBooks sync is running." };

const card = (onConfirm: () => Promise<SubmitOutcome>, phrase: () => string = () => "Acme") =>
  render(() => (
    <TypeToConfirm
      title="Delete company"
      phrase={phrase()}
      phraseKind="company name"
      action="Delete it"
      onConfirm={onConfirm}
    >
      Every member loses the company.
    </TypeToConfirm>
  ));
const field = () => screen.getByRole<HTMLInputElement>("textbox");
const button = () => screen.getByRole<HTMLButtonElement>("button");
const type = (value: string) => fireEvent.input(field(), { target: { value } });
const enter = () => fireEvent.keyDown(field(), { key: "Enter" });
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("TypeToConfirm", () => {
  it("names the card, the field and the button, and reads the warning", () => {
    card(async () => DONE);
    expect(screen.getByRole("group", { name: "Delete company" })).toBeTruthy();
    expect(
      screen.getByRole("textbox", {
        name: "Type the company name Acme to confirm",
        description: "Every member loses the company.",
      }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Delete it" })).toBeTruthy();
    expect(field().getAttribute("autocomplete")).toBe("off");
  });

  it.each(["", "acme", "Acme ", "Acm"])("stays off for %j, by button and by Enter", (text) => {
    const act = vi.fn(async () => DONE);
    card(act);
    type(text);
    expect(button().disabled).toBe(true);
    enter();
    expect(act).not.toHaveBeenCalled();
  });

  it.each(["", "  "])("never arms for the blank phrase %j", (phrase) => {
    const act = vi.fn(async () => DONE);
    card(act, () => phrase);
    type(phrase);
    enter();
    expect(button().disabled).toBe(true);
    expect(act).not.toHaveBeenCalled();
  });

  it("runs once for a double Enter and a click, then clears", async () => {
    let finish = (_: SubmitOutcome) => {};
    const act = vi.fn(() => new Promise<SubmitOutcome>((resolve) => { finish = resolve; }));
    card(act);
    type("Acme");
    enter();
    enter();
    fireEvent.click(button());
    expect(act).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Working…" }).getAttribute("aria-busy")).toBe("true");
    finish(DONE);
    await settle();
    expect(field().value).toBe("");
    expect(button().disabled).toBe(true);
  });

  it("says a refusal, keeps the text, and can try again", async () => {
    const act = vi.fn(async (): Promise<SubmitOutcome> => BUSY);
    card(act);
    type("Acme");
    enter();
    await settle();
    expect(screen.getByRole("alert").textContent).toBe("A QuickBooks sync is running.");
    expect(button().disabled).toBe(false);
    act.mockResolvedValueOnce(DONE);
    fireEvent.click(button());
    await settle();
    expect(act).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it.each([
    ["rejects", () => Promise.reject(new Error("offline"))],
    ["throws", () => { throw new Error("offline"); }],
  ])("shows a failure and stays usable when the action %s", async (_, act) => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    card(act);
    type("Acme");
    enter();
    await settle();
    expect(screen.getByRole("alert").textContent).toContain("Something went wrong");
    expect(button().disabled).toBe(false);
    expect(log).toHaveBeenCalledTimes(1);
  });

  it("disarms when the phrase changes, also when it changes back", () => {
    const [phrase, setPhrase] = createSignal("Acme");
    card(async () => DONE, phrase);
    type("Acme");
    expect(button().disabled).toBe(false);
    setPhrase("Borealis");
    setPhrase("Acme");
    expect(field().value).toBe("");
    expect(button().disabled).toBe(true);
  });
});
