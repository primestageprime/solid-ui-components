import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SubmitOutcome } from "../../internal/submission";
import { Modal } from "../Modal";
import { AccountSection, type AccountSectionProps, type HeldAccount } from "./AccountSection";

const KINDS = [
  { id: "cash", label: "Cash" },
  { id: "card", label: "Card" },
];
const HARBOR: HeldAccount = {
  id: "1",
  name: "Harbor",
  kind: "cash",
  origin: "QuickBooks",
  balanceCents: -123_400,
  bank: { cents: 120_000, asOf: "Oct 20, 2026" },
};
const DONE: SubmitOutcome = { kind: "done" };

const draw = (start: HeldAccount | null, more: Partial<AccountSectionProps> = {}) => {
  const [account, setAccount] = createSignal(start);
  const onSave = vi.fn(more.onSave ?? (async (_: object): Promise<SubmitOutcome> => DONE));
  const onDelete = vi.fn(more.onDelete ?? (async (): Promise<SubmitOutcome> => DONE));
  render(() => (
    <AccountSection
      kinds={KINDS}
      balanceNote="Set it under Forecast."
      account={account()}
      onSave={onSave}
      onDelete={onDelete}
    />
  ));
  return { onSave, onDelete, setAccount };
};
const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Name" });
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const radio = (name: string) => screen.getByRole("radio", { name });
/** The section itself holds a focus that has lost its button. */
const section = () => screen.getByRole("group", { name: "Account" });
const type = (value: string) => fireEvent.input(field(), { target: { value } });
const enter = () => fireEvent.keyDown(field(), { key: "Enter" });
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
/** The step that is out is `inert`. jsdom keeps that as a property only. */
const out = (el: HTMLElement | null): boolean =>
  el !== null && ((el as HTMLElement & { inert?: boolean }).inert === true || out(el.parentElement));

afterEach(cleanup);

describe("AccountSection", () => {
  it("states the account, takes no focus, and has nothing to save", () => {
    draw(HARBOR);
    expect(field().value).toBe("Harbor");
    expect(radio("Cash").getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("group", { name: "Source" }).textContent).toContain("QuickBooks");
    expect(screen.getByRole("group", { name: "Balance" }).textContent).toContain("-$1,234.00");
    expect(screen.getByRole("group", { name: "Bank balance" }).textContent).toContain(
      "$1,200.00 as of Oct 20, 2026",
    );
    expect(document.activeElement).toBe(document.body);
    expect(button("Save").disabled).toBe(true);
  });

  it("saves the trimmed name once, or the kind alone", async () => {
    const { onSave } = draw(HARBOR);
    type("  Harbor Checking ");
    enter();
    enter();
    await settle();
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ name: "Harbor Checking", kind: "cash" });
    expect(screen.queryByText(/saved/i)).toBeNull();
    expect(button("Save").disabled).toBe(true);
    fireEvent.click(radio("Card"));
    button("Save").focus();
    fireEvent.click(button("Save"));
    await settle();
    expect(document.activeElement).toBe(section());
    expect(onSave).toHaveBeenLastCalledWith({ name: "Harbor Checking", kind: "card" });
  });

  it("shows a refusal and keeps what was typed", async () => {
    draw(HARBOR, { onSave: async () => ({ kind: "refused", reason: "That name is taken." }) });
    type("Till");
    enter();
    await settle();
    expect(screen.getByRole("alert").textContent).toBe("That name is taken.");
    expect(field().value).toBe("Till");
    expect(button("Save").disabled).toBe(false);
  });

  it("drops the changes on Cancel, back to what was last saved", async () => {
    draw(HARBOR);
    expect(button("Cancel").disabled).toBe(true);
    type("");
    fireEvent.click(radio("Card"));
    expect(button("Save").disabled).toBe(true);
    button("Cancel").focus();
    fireEvent.click(button("Cancel"));
    expect(document.activeElement).toBe(section());
    expect(field().value).toBe("Harbor");
    expect(radio("Cash").getAttribute("aria-checked")).toBe("true");
    type("Till");
    enter();
    await settle();
    type("Till 2");
    fireEvent.click(button("Cancel"));
    expect(field().value).toBe("Till");
    expect(button("Save").disabled).toBe(true);
  });

  it("follows live data until a person types, and never writes over that", () => {
    const { setAccount } = draw(HARBOR);
    setAccount({ ...HARBOR, name: "Harbor (synced)" });
    expect(field().value).toBe("Harbor (synced)");
    expect(button("Save").disabled).toBe(true);
    type("My harbor");
    setAccount({ ...HARBOR, name: "Harbor 3", kind: "card" });
    expect(field().value).toBe("My harbor");
    expect(radio("Card").getAttribute("aria-checked")).toBe("true");
  });

  it.each(["before", "after"])("adds an account whose row arrives %s the answer", async (when) => {
    const added: HeldAccount = { ...HARBOR, name: "Till", balanceCents: 0 };
    const { onSave, setAccount } = draw(null, {
      onSave: async () => {
        if (when === "before") setAccount(added);
        return DONE;
      },
    });
    expect(screen.queryByRole("button", { name: /Delete/ })).toBeNull();
    enter();
    expect(onSave).not.toHaveBeenCalled();
    type("Till");
    fireEvent.click(button("Add"));
    await settle();
    setAccount(added);
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ name: "Till", kind: "cash" });
    expect(screen.queryByText(/added\./i)).toBeNull();
    expect(field().value).toBe("Till");
    expect(button("Save").disabled).toBe(true);
    setAccount({ ...added, name: "Till 2" });
    expect(field().value).toBe("Till 2");
  });

  it("keeps a name typed for a new account when an import brings one", () => {
    const { setAccount } = draw(null);
    type("Till");
    setAccount(HARBOR);
    expect(field().value).toBe("Till");
    expect(button("Save").disabled).toBe(false);
  });

  it("asks before it deletes, and Keep or Escape steps back", () => {
    const { onDelete } = draw(HARBOR);
    fireEvent.click(button("Delete Harbor"));
    expect(out(button("Delete Harbor"))).toBe(true);
    expect(out(screen.getByText("Delete Harbor?"))).toBe(false);
    expect(document.activeElement).toBe(button("Keep Harbor"));
    fireEvent.click(button("Keep Harbor"));
    expect(document.activeElement).toBe(button("Delete Harbor"));
    fireEvent.click(button("Delete Harbor"));
    fireEvent.keyDown(button("Keep Harbor"), { key: "Escape" });
    expect(out(button("Delete Harbor now"))).toBe(true);
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("deletes once, and starts a blank account when the row is gone", async () => {
    const { onDelete, setAccount } = draw(HARBOR);
    type("half a na");
    fireEvent.click(button("Delete Harbor"));
    fireEvent.click(button("Delete Harbor now"));
    fireEvent.click(button("Delete Harbor now"));
    await settle();
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(button("Delete Harbor now").getAttribute("aria-busy")).toBe("true");
    setAccount(null);
    await settle();
    expect(field().value).toBe("");
    expect(screen.queryByText(/deleted/i)).toBeNull();
    expect(document.activeElement).toBe(section());
    expect(button("Add").disabled).toBe(true);
    setAccount(HARBOR);
    expect(out(button("Delete Harbor"))).toBe(false);
  });

  it("takes a new account when the row was gone before the answer", async () => {
    const { setAccount } = draw(HARBOR, {
      onDelete: async () => {
        setAccount(null);
        return DONE;
      },
    });
    fireEvent.click(button("Delete Harbor"));
    fireEvent.click(button("Delete Harbor now"));
    await settle();
    type("Till");
    expect(button("Add").disabled).toBe(false);
  });

  it("says why a delete was refused, and goes back to the first step", async () => {
    draw(HARBOR, { onDelete: async () => ({ kind: "refused", reason: "Scenario 14 uses it." }) });
    fireEvent.click(button("Delete Harbor"));
    fireEvent.click(button("Delete Harbor now"));
    await settle();
    expect(screen.getByRole("alert").textContent).toBe("Scenario 14 uses it.");
    expect(document.activeElement).toBe(button("Delete Harbor"));
  });

  it("takes its own heading", () => {
    render(() => (
      <AccountSection title="Harbor" account={HARBOR} kinds={KINDS} onSave={vi.fn()} onDelete={vi.fn()} />
    ));
    expect(screen.getByRole("group", { name: "Harbor" })).toBeTruthy();
  });

  it("keeps the account on Escape, and the dialog around it stays open", () => {
    const onClose = vi.fn();
    render(() => (
      <Modal open onClose={onClose} title="Settings">
        <AccountSection account={HARBOR} kinds={KINDS} onSave={vi.fn()} onDelete={vi.fn()} />
      </Modal>
    ));
    fireEvent.click(button("Delete Harbor"));
    expect(document.activeElement).toBe(button("Keep Harbor"));
    fireEvent.keyDown(button("Keep Harbor"), { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(button("Delete Harbor"));
  });
});
