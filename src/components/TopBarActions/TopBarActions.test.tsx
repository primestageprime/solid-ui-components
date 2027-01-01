import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import {
  SpreadTopBarActions,
  TopBarActions,
  modeOfRow,
  modeRows,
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
  it("draws the bell and the account menu, and no Settings or theme button", () => {
    setup({ notifications: { items: [] } });
    expect(names()).toEqual([
      "Notifications",
      "Account menu for Sam Rivera",
    ]);
  });

  it("draws no bell without the notifications group", () => {
    setup();
    expect(names()).toEqual(["Account menu for Sam Rivera"]);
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
    expect(rows.map((r) => r.textContent?.trim())).toEqual([
      "Light",
      "Dark",
      "Settings",
      "Workshop",
      "Cases",
      "Sign out",
    ]);
    expect(rows.map((r) => r.getAttribute("href"))).toEqual([null, null, null, "/workshop", "/cases", null]);
    expect(rows.map((r) => r.getAttribute("aria-current"))).toEqual(["true", null, null, null, "page", null]);
    expect(screen.getByText("Dev")).toBeTruthy();
  });

  it("puts only Settings, the theme rows and Sign out in a production build's menu", () => {
    setup({ menuPages: undefined });
    fireEvent.click(screen.getByRole("button", { name: /Account menu/ }));
    expect(screen.getAllByRole("menuitem").map((r) => r.textContent?.trim())).toEqual([
      "Light",
      "Dark",
      "Settings",
      "Sign out",
    ]);
    expect(screen.getByText("Theme")).toBeTruthy();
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
    expect(shared).toHaveLength(2);
  });

  const openMenu = () =>
    fireEvent.click(screen.getByRole("button", { name: /Account menu/ }));
  const themeRow = (name: "Light" | "Dark") =>
    screen.getByRole("menuitem", { name });

  it("draws Light with a sun and Dark with a moon", () => {
    expect(modeRows("light").map((r) => [r.label, r.icon])).toEqual([
      ["Light", "light-mode"],
      ["Dark", "dark-mode"],
    ]);
  });

  it("reads a theme row back to its mode, and no other row", () => {
    const [light, dark] = modeRows("dark");
    expect(modeOfRow(light.id)).toBe("light");
    expect(modeOfRow(dark.id)).toBe("dark");
    expect(modeOfRow("settings")).toBeNull();
  });

  it.each(["light", "dark"] as const)("in %s mode, marks that row of the account menu as chosen", (mode) => {
    setup({ mode });
    openMenu();
    const chosen = themeRow(mode === "light" ? "Light" : "Dark");
    const other = themeRow(mode === "light" ? "Dark" : "Light");
    expect(chosen.getAttribute("aria-current")).toBe("true");
    expect(other.getAttribute("aria-current")).toBeNull();
  });

  it.each([
    ["light", "Dark", "dark"],
    ["dark", "Light", "light"],
  ] as const)("in %s mode, reports %s when its row is picked", (mode, row, next) => {
    const { onModeChange, onOpenSettings } = setup({ mode });
    openMenu();
    fireEvent.click(themeRow(row));
    expect(onModeChange).toHaveBeenCalledExactlyOnceWith(next);
    expect(onOpenSettings).not.toHaveBeenCalled();
  });

  it("does not own the mode: the chosen row follows the prop", () => {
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
    openMenu();
    fireEvent.click(themeRow("Dark"));
    openMenu();
    expect(themeRow("Light").getAttribute("aria-current")).toBe("true");
    setMode("dark");
    expect(themeRow("Dark").getAttribute("aria-current")).toBe("true");
  });

  it("offers the stock themes in place of Light and Dark when given a theme", () => {
    const onChange = vi.fn();
    const { onModeChange } = setup({ theme: { value: "hud", onChange } });
    openMenu();
    expect(screen.getAllByRole("menuitem").map((r) => r.textContent?.trim())).toEqual(["Settings", "Sign out"]);
    expect(screen.getAllByRole("menuitemradio").map((r) => r.getAttribute("aria-label"))).toEqual([
      "HUD",
      "Material 3",
      "Material 3 (dark)",
    ]);
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Material 3" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("m3-light");
    expect(onModeChange).not.toHaveBeenCalled();
  });

  it("reports a click on Settings", () => {
    const { onOpenSettings } = setup();
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: "Settings" }));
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

describe("SpreadTopBarActions", () => {
  it("draws the switch and Settings in the bar, and neither in the menu", () => {
    const onModeChange = vi.fn();
    const onOpenSettings = vi.fn();
    render(() => (
      <SpreadTopBarActions user={USER} mode="light" onModeChange={onModeChange}
        onOpenSettings={onOpenSettings} onSignIn={() => {}} onSignOut={() => {}} />
    ));
    expect(names()).toEqual(["Switch to dark mode", "Settings", "Account menu for Sam Rivera"]);
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    expect(onModeChange).toHaveBeenCalledExactlyOnceWith("dark");
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
    expect(onOpenSettings).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: /Account menu/ }));
    expect(screen.queryByText("Settings")).toBeNull();
    expect(screen.queryByText("Dark")).toBeNull();
    expect(screen.getByText("Sign out")).toBeTruthy();
  });
});
