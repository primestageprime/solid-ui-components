import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PageStatus, type PageStatusValue } from "./PageStatus";

const LOADING: PageStatusValue = { kind: "loading", what: "your data" };
const SLOW: PageStatusValue = { kind: "slow", what: "your data", advice: "Reload the page." };
const failed = (more: object = {}): PageStatusValue => ({
  kind: "failed",
  what: "payroll",
  advice: "Your saved work is safe.",
  ...more,
});
const toggle = () => screen.getByRole("button", { name: "Technical details" });

afterEach(cleanup);

describe("PageStatus", () => {
  it("announces loading, then slow, in the same region", () => {
    const [status, setStatus] = createSignal<PageStatusValue>(LOADING);
    render(() => <PageStatus status={status()} />);
    const region = screen.getByRole("status");
    // The icon draws a blank text node.
    expect(region.textContent?.trim()).toBe("Loading your data…");
    setStatus(SLOW);
    expect(screen.getByRole("status")).toBe(region);
    expect(region.textContent?.trim()).toBe("Still loading your data…Reload the page.");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("announces a failure, and offers a retry only when the caller can retry", () => {
    const onRetry = vi.fn();
    const [status, setStatus] = createSignal(failed());
    render(() => <PageStatus status={status()} />);
    expect(screen.getByRole("alert").textContent).toBe(
      "Could not load payroll.Your saved work is safe.",
    );
    expect(screen.getByRole("status").textContent).toBe("");
    expect(screen.queryByRole("button")).toBeNull();
    setStatus(failed({ onRetry }));
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["slow", { ...SLOW, details: "route module pending" }],
    ["failed", failed({ details: "route module pending" })],
  ])("keeps the details of %s behind a toggle", (_, status) => {
    render(() => <PageStatus status={status as PageStatusValue} />);
    expect(screen.queryByText("route module pending")).toBeNull();
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggle());
    expect(toggle().getAttribute("aria-expanded")).toBe("true");
    const region = screen.getByRole("region", { name: "Technical details" });
    expect(region.textContent).toBe("route module pending");
    expect(region.id).toBe(toggle().getAttribute("aria-controls"));
    fireEvent.click(toggle());
    expect(screen.queryByText("route module pending")).toBeNull();
  });
});
