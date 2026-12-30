import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SettingRow } from "../SettingsSection";
import { CopyField } from "./CopyField";
import { IDLE, nextCopyState } from "./copyState";

const LINK = "https://app.example.test/join/fake-invite-1";

const clipboard = (writeText: unknown): void => {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: writeText === undefined ? undefined : { writeText },
  });
};
const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Invite link" });
const selected = (el: HTMLInputElement) =>
  el.value.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0);
const press = async (name = "Copy Invite link") => {
  fireEvent.click(screen.getByRole("button", { name }));
  await vi.advanceTimersByTimeAsync(0);
};

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, "clipboard");
});

describe("nextCopyState", () => {
  it("lets Copied expire, and keeps the advice after a refusal", () => {
    expect(nextCopyState({ kind: "copied" }, { kind: "expired" })).toEqual(IDLE);
    expect(nextCopyState({ kind: "refused" }, { kind: "expired" })).toEqual({ kind: "refused" });
    expect(nextCopyState({ kind: "refused" }, { kind: "wrote" })).toEqual({ kind: "copied" });
    expect(nextCopyState({ kind: "refused" }, { kind: "value-changed" })).toEqual(IDLE);
  });
});

describe("CopyField", () => {
  it("is read-only, and selects the whole value on focus and on click", () => {
    render(() => <CopyField label="Invite link" value={LINK} />);
    expect(field().readOnly).toBe(true);
    for (const act of [() => field().focus(), () => fireEvent.click(field())]) {
      field().setSelectionRange(0, 0);
      act();
      expect(selected(field())).toBe(LINK);
    }
  });

  it("says Copied after the write, tells a screen reader, and goes back", async () => {
    const write = vi.fn().mockResolvedValue(undefined);
    clipboard(write);
    render(() => <CopyField label="Invite link" value={LINK} />);
    await press();
    expect(write).toHaveBeenCalledExactlyOnceWith(LINK);
    expect(screen.getByRole("button", { name: "Copied Invite link" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Invite link copied");
    await vi.advanceTimersByTimeAsync(2000);
    expect(screen.getByRole("button", { name: "Copy Invite link" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it.each([
    ["refuses", vi.fn().mockRejectedValue(new Error("no"))],
    ["is missing", undefined],
  ])("never says Copied when the clipboard %s", async (_, write) => {
    const logs = [vi.spyOn(console, "error"), vi.spyOn(console, "warn"), vi.spyOn(console, "log")];
    clipboard(write);
    render(() => <CopyField label="Invite link" value={LINK} />);
    await press();
    expect(screen.queryByRole("button", { name: "Copied Invite link" })).toBeNull();
    expect(screen.getByRole("alert").textContent).toContain("copy it by hand");
    expect(document.activeElement).toBe(field());
    expect(selected(field())).toBe(LINK);
    for (const log of logs) expect(log).not.toHaveBeenCalled();
  });

  it("drops the answer about a value that changed during the write", async () => {
    let finish = () => {};
    clipboard(() => new Promise<void>((resolve) => { finish = resolve; }));
    const [value, setValue] = createSignal(LINK);
    render(() => <CopyField label="Invite link" value={value()} />);
    await press();
    setValue("https://app.example.test/join/fake-invite-2");
    finish();
    await vi.advanceTimersByTimeAsync(0);
    expect(screen.getByRole("button", { name: "Copy Invite link" })).toBeTruthy();
  });

  it("leaves no timer behind", async () => {
    clipboard(vi.fn().mockResolvedValue(undefined));
    const { unmount } = render(() => <CopyField label="Invite link" value={LINK} />);
    await press();
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("is named once in a SettingRow, which adds its hint", () => {
    render(() => (
      <SettingRow label="Invite link" hint="It works once.">
        <CopyField label="Invite link" value={LINK} />
      </SettingRow>
    ));
    expect(screen.getByRole("textbox", { name: "Invite link", description: "It works once." })).toBeTruthy();
    expect(screen.queryByRole("group")).toBeNull();
  });
});
