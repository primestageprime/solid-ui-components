import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SubmitOutcome } from "../../internal/submission";
import { NameDialog, type NameDialogProps } from "./NameDialog";

const DONE: SubmitOutcome = { kind: "done" };
const TAKEN: SubmitOutcome = { kind: "refused", reason: "That name is taken." };

const open = (more: Partial<NameDialogProps> = {}) => {
  const props = {
    onClose: vi.fn(),
    onSubmit: vi.fn(async (_: string): Promise<SubmitOutcome> => DONE),
    ...more,
  };
  render(() => (
    <NameDialog open title="Add company" fieldLabel="Company name" action="Add" {...props} />
  ));
  return props;
};
const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Company name" });
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const type = (value: string) => fireEvent.input(field(), { target: { value } });
const enter = () => fireEvent.keyDown(field(), { key: "Enter" });
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
/** An `onSubmit` that waits for the test to answer. */
const held = () => {
  let answer = (_: SubmitOutcome) => {};
  const onSubmit = vi.fn(
    (_: string) => new Promise<SubmitOutcome>((resolve) => { answer = resolve; }),
  );
  return { onSubmit, answer: (outcome: SubmitOutcome) => answer(outcome) };
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("NameDialog", () => {
  it("is named by its title, and opens with the proposed name selected", () => {
    open({ proposed: "Baseline copy", note: "The baseline stays as it is." });
    expect(screen.getByRole("dialog", { name: "Add company" })).toBeTruthy();
    expect(screen.getByText("The baseline stays as it is.")).toBeTruthy();
    expect(document.activeElement).toBe(field());
    expect(field().readOnly).toBe(false);
    expect([field().selectionStart, field().selectionEnd]).toEqual([0, 13]);
  });

  it("sends the trimmed name, and never a blank one", async () => {
    const { onSubmit } = open();
    type("   ");
    enter();
    expect(button("Add").disabled).toBe(true);
    expect(onSubmit).not.toHaveBeenCalled();
    type("  Acme  ");
    enter();
    await settle();
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith("Acme");
  });

  it("says why its button is off while the name is blank", async () => {
    open();
    const reason = document.getElementById(button("Add").getAttribute("aria-describedby") ?? "");
    expect(reason?.textContent).toBe("Company name: fill this in.");
    enter();
    await vi.waitFor(() =>
      expect(document.querySelector(".sui-sr-only[aria-live]")?.textContent).toBe(
        "Company name: fill this in.",
      ),
    );
    type("Acme");
    expect(screen.queryByText("Company name: fill this in.", { ignore: ".sui-sr-only" })).toBeNull();
    expect(button("Add").hasAttribute("aria-describedby")).toBe(false);
  });

  it("sends once for a double Enter, and stays open and busy while it runs", async () => {
    const { onSubmit, answer } = held();
    const { onClose } = open({ onSubmit });
    type("Acme");
    enter();
    enter();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(button("Working…").getAttribute("aria-busy")).toBe("true");
    expect(button("Cancel").disabled).toBe(true);
    expect(field().readOnly).toBe(true);
    fireEvent.keyDown(document.body, { key: "Escape" });
    fireEvent.click(button("Close modal"));
    expect(onClose).not.toHaveBeenCalled();
    answer(DONE);
    await settle();
    enter();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    fireEvent.click(button("Cancel"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("says a refusal, keeps the name, and can try again", async () => {
    const onSubmit = vi.fn(async (_: string) => TAKEN);
    open({ onSubmit });
    type("Acme");
    enter();
    await settle();
    expect(screen.getByRole("alert").textContent).toBe("That name is taken.");
    expect(field().value).toBe("Acme");
    enter();
    await settle();
    expect(onSubmit).toHaveBeenCalledTimes(2);
  });

  it("shows a failure when the promise rejects", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    open({ onSubmit: () => Promise.reject(new Error("offline")) });
    type("Acme");
    enter();
    await settle();
    expect(screen.getByRole("alert").textContent).toContain("Something went wrong");
    expect(button("Add").disabled).toBe(false);
  });

  it("says why it can't send yet, and sends when it can", () => {
    const [waiting, setWaiting] = createSignal<string | undefined>("Signing you in…");
    const onSubmit = vi.fn(async (_: string): Promise<SubmitOutcome> => DONE);
    render(() => (
      <NameDialog open title="Add company" fieldLabel="Company name" action="Add"
        waitingFor={waiting()} onClose={() => {}} onSubmit={onSubmit} />
    ));
    type("Acme");
    enter();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toBe("Signing you in…");
    setWaiting(undefined);
    enter();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("starts clean on each open", () => {
    const [shown, setShown] = createSignal(true);
    render(() => (
      <NameDialog open={shown()} title="Add company" fieldLabel="Company name" action="Add"
        onClose={() => setShown(false)} onSubmit={async () => DONE} />
    ));
    type("Acme");
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    setShown(true);
    expect(field().value).toBe("");
  });
});
