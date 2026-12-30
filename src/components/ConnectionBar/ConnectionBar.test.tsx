import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConnectionBar, type ConnectionNotice } from "./ConnectionBar";

afterEach(cleanup);

describe("ConnectionBar", () => {
  it("speaks inside a region that is there before the trouble", () => {
    const [notice, setNotice] = createSignal<ConnectionNotice | null>(null);
    render(() => <ConnectionBar notice={notice()} />);
    const region = screen.getByRole("status");
    expect(region.textContent).toBe("");
    setNotice({ tone: "warn", message: "Reconnecting to the server…" });
    expect(screen.getByRole("status")).toBe(region);
    expect(region.textContent).toBe("Reconnecting to the server…");
    expect(screen.queryByRole("button")).toBeNull();
    setNotice(null);
    expect(region.textContent).toBe("");
  });

  it("keeps the button and its focus when the message and the tone change", () => {
    const first = vi.fn();
    const second = vi.fn();
    const [notice, setNotice] = createSignal<ConnectionNotice | null>({
      tone: "error",
      message: "Can't reach the server.",
      detail: "Your work is not saved.",
      onRetry: first,
    });
    render(() => <ConnectionBar notice={notice()} />);
    const button = screen.getByRole("button", { name: "Try again" });
    button.focus();
    setNotice({ tone: "warn", message: "Still trying.", onRetry: second });
    expect(screen.getByRole("button", { name: "Try again" })).toBe(button);
    expect(document.activeElement).toBe(button);
    fireEvent.click(button);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
