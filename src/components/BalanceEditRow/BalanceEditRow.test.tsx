import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SubmitOutcome } from "../../internal/submission";
import { BalanceEditRow, type BalanceEditRowProps, type DatedBalance } from "./BalanceEditRow";

const ON_FILE: DatedBalance = { cents: 123_400, day: "2026-10-20" };
const OFFER = { source: "QuickBooks", cents: 98_765, day: "2026-12-01", asOf: "Dec 1, 2026" };
const DONE: SubmitOutcome = { kind: "done" };

const draw = (more: Partial<BalanceEditRowProps> = {}) => {
  const [onFile, setOnFile] = createSignal<DatedBalance | null>(
    more.onFile === undefined ? ON_FILE : more.onFile,
  );
  const onSave = vi.fn(more.onSave ?? (async (_: DatedBalance): Promise<SubmitOutcome> => DONE));
  render(() => (
    <BalanceEditRow
      label="Starting balance"
      today="2026-12-22"
      statement="The forecast opens on Oct 20, 2026 with $1,234.00."
      {...more}
      onFile={onFile()}
      onSave={onSave}
    />
  ));
  return { onSave, setOnFile };
};
const amount = () => screen.getByRole<HTMLInputElement>("spinbutton", { name: "Starting balance" });
const day = () =>
  screen.getByLabelText<HTMLInputElement>("Starting balance, the day it is true for");
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const type = (value: string) => {
  amount().focus();
  fireEvent.input(amount(), { target: { value } });
};
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(cleanup);

describe("BalanceEditRow", () => {
  it("starts with what is on file, and has nothing to save", () => {
    draw();
    expect(amount().value).toBe("$1,234.00");
    expect(day().value).toBe("2026-10-20");
    expect(button("Save").disabled).toBe(true);
    expect(document.getElementById(amount().getAttribute("aria-describedby") ?? "")?.textContent).toBe(
      "The forecast opens on Oct 20, 2026 with $1,234.00.",
    );
  });

  it.each([
    ["-250.10", -25_010],
    ["0", 0],
    ["19.99", 1_999],
  ])("saves a typed %s as whole cents with its day", async (typed, cents) => {
    const { onSave } = draw();
    type(typed);
    fireEvent.keyDown(amount(), { key: "Enter" });
    await settle();
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ cents, day: "2026-10-20" });
    expect(button("Save").disabled).toBe(true);
    expect(screen.queryByText(/saved/i)).toBeNull();
  });

  it("holds the focus of a button that goes off, under its own name", async () => {
    draw();
    type("50");
    button("Save").focus();
    fireEvent.click(button("Save"));
    await settle();
    const row = screen.getByRole("group", { name: "Starting balance" });
    expect(document.activeElement).toBe(row);
    amount().focus();
    expect(row.hasAttribute("tabindex") || row.hasAttribute("role")).toBe(false);
  });

  it("saves the day alone, and neither a blank day nor a blank amount", async () => {
    const { onSave } = draw();
    fireEvent.input(day(), { target: { value: "" } });
    expect(button("Save").disabled).toBe(true);
    fireEvent.input(day(), { target: { value: "2026-11-01" } });
    type("");
    expect(button("Save").disabled).toBe(true);
    type("1234");
    fireEvent.click(button("Save"));
    await settle();
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ cents: 123_400, day: "2026-11-01" });
  });

  it("can save $0 today at once with nothing on file", async () => {
    const { onSave } = draw({ onFile: null });
    fireEvent.click(button("Save"));
    await settle();
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ cents: 0, day: "2026-12-22" });
  });

  it("arms Save for a balance that has no day on file", () => {
    draw({ onFile: { cents: 500, day: "" } });
    expect(day().value).toBe("2026-12-22");
    expect(button("Save").disabled).toBe(false);
  });

  it("never writes live data over the drafts", () => {
    const { setOnFile } = draw();
    type("50");
    setOnFile({ cents: 777, day: "2026-12-05" });
    expect(amount().value).toBe("50");
    expect(day().value).toBe("2026-10-20");
  });

  it("shows a refusal, keeps the draft, and can send again", async () => {
    const { onSave } = draw({ onSave: async () => ({ kind: "refused", reason: "The day is too early." }) });
    type("50");
    fireEvent.click(button("Save"));
    await settle();
    expect(screen.getByRole("alert").textContent).toBe("The day is too early.");
    fireEvent.click(button("Save"));
    await settle();
    expect(onSave).toHaveBeenCalledTimes(2);
  });

  it("offers another balance until it is on file, and the fields take it", async () => {
    const { onSave } = draw({ offer: OFFER });
    expect(screen.getByRole("group", { name: "QuickBooks balance" }).textContent).toContain(
      "$987.65 as of Dec 1, 2026",
    );
    fireEvent.click(button("Use as starting balance"));
    await settle();
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ cents: 98_765, day: "2026-12-01" });
    expect(screen.queryByRole("button", { name: "Use as starting balance" })).toBeNull();
    expect(amount().value).toBe("$987.65");
    expect(day().value).toBe("2026-12-01");
    expect(button("Save").disabled).toBe(true);
  });

  it("says why an offer can't be taken, and hides one that changes nothing", () => {
    draw({ offer: { ...OFFER, blocked: "Save a starting balance first." } });
    expect(button("Use as starting balance").disabled).toBe(true);
    expect(screen.getByText("Save a starting balance first.")).toBeTruthy();
    cleanup();
    draw({ offer: { ...OFFER, ...ON_FILE } });
    expect(screen.queryByText("QuickBooks balance")).toBeNull();
  });
});
