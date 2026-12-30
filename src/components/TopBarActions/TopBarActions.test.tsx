import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import {
  TopBarActions,
  type ColorMode,
  type TopBarActionsProps,
} from "./TopBarActions";

const USER = { name: "Sam Rivera", email: "sam@example.com" };

const setup = (over: Partial<TopBarActionsProps> = {}) => {
  const events = {
    onModeChange: vi.fn(),
    onOpenSettings: vi.fn(),
    onSignIn: vi.fn(),
    onSignOut: vi.fn(),
  };
  // A prop spread skips `undefined`, so a signed-out case passes `user` itself.
  const user = "user" in over ? over.user : USER;
  const view = render(() => (
    <TopBarActions mode="light" {...events} {...over} user={user} />
  ));
  return { ...view, ...events };
};

const names = () =>
  screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"));

describe("TopBarActions", () => {
  it("draws the bell, the mode switch, Settings and the account menu in order", () => {
    setup({ notifications: { items: [] } });
    expect(names()).toEqual([
      "Notifications",
      "Switch to dark mode",
      "Settings",
      "Account menu for Sam Rivera",
    ]);
  });

  it("draws no bell without the notifications group", () => {
    setup();
    expect(names()).toEqual([
      "Switch to dark mode",
      "Settings",
      "Account menu for Sam Rivera",
    ]);
  });

  it("hands the bell its busy, open and empty states", () => {
    const [open, setOpen] = createSignal(false);
    const onOpenChange = vi.fn(setOpen);
    setup({
      notifications: {
        items: [],
        busy: true,
        emptyLabel: "Nothing new.",
        onOpenChange,
        get open() {
          return open();
        },
      },
    });
    const bell = screen.getByRole("button", { name: "Notifications" });
    expect(bell.getAttribute("aria-busy")).toBe("true");
    expect(screen.queryByText("Nothing new.")).toBeNull();
    setOpen(true);
    expect(screen.getByText("Nothing new.")).toBeTruthy();
    fireEvent.click(bell);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it("lists the menu pages as links under their heading, and Sign out last", () => {
    setup({
      menuPages: {
        label: "Dev",
        children: [
          { href: "/workshop", label: "Workshop" },
          { href: "/cases", label: "Cases" },
        ],
      },
      currentPage: "/cases",
    });
    fireEvent.click(screen.getByRole("button", { name: /Account menu/ }));
    const rows = screen.getAllByRole("menuitem");
    expect(rows.map((r) => r.textContent?.trim())).toEqual(["Workshop", "Cases", "Sign out"]);
    expect(rows.map((r) => r.getAttribute("href"))).toEqual(["/workshop", "/cases", null]);
    expect(rows.map((r) => r.getAttribute("aria-current"))).toEqual([null, "page", null]);
    expect(screen.getByText("Dev")).toBeTruthy();
  });

  it("puts no heading over a lone Sign out, as in a production build", () => {
    setup({ menuPages: undefined });
    fireEvent.click(screen.getByRole("button", { name: /Account menu/ }));
    expect(screen.getAllByRole("menuitem")).toHaveLength(1);
    expect(screen.queryByText("Account")).toBeNull();
  });

  it("shrink-wraps its buttons: no parent stretches or shrinks it", () => {
    const { container } = setup();
    const { width, height, flex, margin, padding } = (
      container.firstElementChild as HTMLElement
    ).style;
    expect({ width, height, margin, padding }).toEqual({
      width: "fit-content",
      height: "fit-content",
      margin: "",
      padding: "",
    });
    expect(flex).toMatch(/^(none|0 0 auto)$/);
  });

  it("gives every button the shared bar button class", () => {
    setup({ notifications: { items: [] } });
    const shared = screen
      .getAllByRole("button")
      .filter((b) => b.classList.contains("sui-bar-button"));
    expect(shared).toHaveLength(4);
  });

  it.each([
    ["light", "Switch to dark mode", "dark-mode", "dark"],
    ["dark", "Switch to light mode", "light-mode", "light"],
  ] as const)("in %s mode, names, draws and reports the other mode", (mode, name, icon, next) => {
    const { onModeChange } = setup({ mode });
    const button = screen.getByRole("button", { name });
    expect(button.querySelector(`[aria-label="${icon}"]`)).not.toBeNull();
    fireEvent.click(button);
    expect(onModeChange).toHaveBeenCalledExactlyOnceWith(next);
  });

  it("does not own the mode: the switch follows the prop, on the same button", () => {
    const [mode, setMode] = createSignal<ColorMode>("light");
    render(() => (
      <TopBarActions
        mode={mode()}
        onModeChange={() => {}}
        onOpenSettings={() => {}}
        onSignIn={() => {}}
        onSignOut={() => {}}
      />
    ));
    const before = screen.getByRole("button", { name: "Switch to dark mode" });
    fireEvent.click(before);
    expect(before.getAttribute("aria-label")).toBe("Switch to dark mode");
    setMode("dark");
    expect(screen.getByRole("button", { name: "Switch to light mode" })).toBe(before);
  });

  it("reports a click on Settings", () => {
    const { onOpenSettings } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
    expect(onOpenSettings).toHaveBeenCalledTimes(1);
  });

  it("reports Sign out when signed in, and Sign in when signed out", () => {
    const signedIn = setup();
    fireEvent.click(screen.getByRole("button", { name: /Account menu/ }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Sign out" }));
    expect(signedIn.onSignOut).toHaveBeenCalledTimes(1);
    signedIn.unmount();

    const signedOut = setup({ user: undefined });
    fireEvent.click(screen.getByRole("button", { name: "Account menu" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Sign in" }));
    expect(signedOut.onSignIn).toHaveBeenCalledTimes(1);
  });

  it("keeps the notification panel open when its items change", () => {
    const [items, setItems] = createSignal([{ id: "a", title: "First" }]);
    const onMarkAllRead = vi.fn();
    const onOpenChange = vi.fn();
    setup({
      get notifications() {
        return { items: items(), onMarkAllRead, onOpenChange };
      },
    });
    fireEvent.click(screen.getByRole("button", { name: "Notifications" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    setItems([{ id: "b", title: "Second" }]);
    expect(screen.getByText("Second")).toBeTruthy();
    fireEvent.click(screen.getByText("Mark all as read"));
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);
  });
});
