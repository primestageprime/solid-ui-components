import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { UserMenu, userInitials, userMenuHeader, userMenuItems, userMenuLabel } from "./UserMenu";

// The panel portals to document.body, so panel queries go to the body.
afterEach(cleanup);

const open = (root: HTMLElement): void => {
  fireEvent.click(root.querySelector(".sui-popover-menu__trigger")!);
};
/** A row's text, or an icon button's accessible name. */
const itemName = (el: Element): string => el.getAttribute("aria-label") ?? el.textContent?.trim() ?? "";
const itemLabels = (): string[] =>
  [...document.body.querySelectorAll('[role^="menuitem"]')].map(itemName);
const clickItem = (label: string): void => {
  const el = [...document.body.querySelectorAll<HTMLElement>('[role^="menuitem"]')].find(
    (one) => itemName(one) === label,
  );
  fireEvent.click(el!);
};

const ADA = { name: "Ada Lovelace", email: "ada@example.com" };

describe("userInitials", () => {
  it("takes the first letter of the first two words", () => {
    expect(userInitials(ADA)).toBe("AL");
    expect(userInitials({ name: "  grace  ", email: "g@x.io" })).toBe("G");
  });
  it("falls back to the email's first letter, then to ?", () => {
    expect(userInitials({ name: "", email: "zed@x.io" })).toBe("Z");
    expect(userInitials({ name: "", email: "" })).toBe("?");
    expect(userInitials(undefined)).toBe("?");
  });
});

describe("userMenuHeader", () => {
  it("names the address, a user with none, and no user", () => {
    expect(userMenuHeader(ADA)).toBe("ada@example.com");
    expect(userMenuHeader({ name: "", email: " " })).toBe("Signed in");
    expect(userMenuHeader(undefined)).toBe("Not signed in");
  });
});

describe("userMenuItems", () => {
  it("appends exactly one of Sign in / Sign out after the caller's items", () => {
    const settings = { id: "settings", label: "Settings" };
    expect(userMenuItems([settings], true).map((i) => i.label)).toEqual([
      "Settings",
      "Sign out",
    ]);
    expect(userMenuItems([], false).map((i) => i.label)).toEqual(["Sign in"]);
  });
  it("gives the pair its own heading only after a group of the caller's", () => {
    const groups = (group?: string) =>
      userMenuItems([{ id: "x", label: "X", group }], true).map((i) => i.group);
    expect(groups("Dev")).toEqual(["Dev", "Account"]);
    expect(groups()).toEqual([undefined, undefined]);
  });
});

describe("UserMenu", () => {
  it("signed in: shows initials, the email header, the caller's items and Sign out", () => {
    const { container } = render(() => (
      <UserMenu
        user={ADA}
        items={[{ id: "settings", label: "Settings", icon: "gear" }]}
        onSignIn={() => {}}
        onSignOut={() => {}}
      />
    ));
    expect(container.textContent).toContain("AL");
    open(container);
    expect(document.body.textContent).toContain("ada@example.com");
    expect(itemLabels()).toEqual(["Settings", "Sign out"]);
  });

  it("footer: a non-interactive line below Sign out", () => {
    const { container } = render(() => (
      <UserMenu
        user={ADA}
        footer={<span>ui v1.2.3</span>}
        onSignIn={() => {}}
        onSignOut={() => {}}
      />
    ));
    open(container);
    const footer = document.body.querySelector(".sui-popover-menu__footer") as HTMLElement;
    expect(footer.textContent).toBe("ui v1.2.3");
    expect(footer.getAttribute("role")).toBe("presentation");
    const panel = document.body.querySelector(".sui-popover-menu__panel")!;
    expect(panel.lastElementChild).toBe(footer);
    expect(itemLabels()).toEqual(["Sign out"]);
  });

  it("signed out: ? avatar, 'Not signed in', and Sign in fires onSignIn", () => {
    const onSignIn = vi.fn();
    const onSignOut = vi.fn();
    const { container } = render(() => (
      <UserMenu onSignIn={onSignIn} onSignOut={onSignOut} />
    ));
    expect(container.textContent).toContain("?");
    open(container);
    expect(document.body.textContent).toContain("Not signed in");
    clickItem("Sign in");
    expect(onSignIn).toHaveBeenCalledOnce();
    expect(onSignOut).not.toHaveBeenCalled();
  });

  it("routes a caller item to onSelect and Sign out to onSignOut, never both", () => {
    const onSelect = vi.fn();
    const onSignOut = vi.fn();
    const { container } = render(() => (
      <UserMenu
        user={ADA}
        items={[{ id: "settings", label: "Settings" }]}
        onSelect={onSelect}
        onSignIn={() => {}}
        onSignOut={onSignOut}
      />
    ));
    open(container);
    clickItem("Settings");
    expect(onSelect).toHaveBeenCalledWith("settings");
    open(container);
    clickItem("Sign out");
    expect(onSignOut).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("renders the optional status line under the email", () => {
    const { container } = render(() => (
      <UserMenu
        user={ADA}
        status={<span data-testid="status">3 open</span>}
        onSignIn={() => {}}
        onSignOut={() => {}}
      />
    ));
    open(container);
    expect(document.body.querySelector('[data-testid="status"]')?.textContent).toBe(
      "3 open",
    );
  });
});

describe("UserMenu theme", () => {
  const setup = () => {
    const onChange = vi.fn();
    const onSelect = vi.fn();
    const { container } = render(() => (
      <UserMenu
        user={ADA}
        items={[{ id: "settings", label: "Settings" }]}
        theme={{ value: "m3-light", onChange }}
        onSelect={onSelect}
        onSignIn={() => {}}
        onSignOut={() => {}}
      />
    ));
    open(container);
    return { onChange, onSelect };
  };

  it("lists the stock themes, the caller's items, then Sign out", () => {
    setup();
    expect(itemLabels()).toEqual(["HUD", "Material 3", "Material 3 (dark)", "Settings", "Sign out"]);
    expect(document.body.querySelector('[aria-checked="true"]')?.getAttribute("aria-label")).toBe("Material 3");
  });

  it("puts the three themes side by side in one group named Theme", () => {
    setup();
    const group = document.body.querySelector('[role="group"][aria-label="Theme"]')!;
    expect([...group.children].map((el) => el.getAttribute("title"))).toEqual(["HUD", "Material 3", "Material 3 (dark)"]);
    expect(group.textContent?.trim()).toBe("");
  });

  it("steps along the theme line with Left and Right, wrapping at its ends", () => {
    setup();
    const [hud, light, dark] = [...document.body.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    hud.focus();
    fireEvent.keyDown(hud, { key: "ArrowRight" });
    expect(document.activeElement).toBe(light);
    fireEvent.keyDown(light, { key: "ArrowLeft" });
    fireEvent.keyDown(hud, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(dark);
    fireEvent.keyDown(dark, { key: "ArrowDown" });
    expect(document.activeElement?.textContent?.trim()).toBe("Settings");
  });

  it("heads the rows under the theme line once, as Account", () => {
    setup();
    const headings = [...document.body.querySelectorAll(".sui-popover-menu__group")].map((el) => el.textContent);
    expect(headings).toEqual(["Theme", "Account"]);
  });

  it("reports a picked theme to theme.onChange, and never to onSelect", () => {
    const { onChange, onSelect } = setup();
    clickItem("Material 3 (dark)");
    expect(onChange).toHaveBeenCalledExactlyOnceWith("m3-dark");
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe("UserMenu trigger name", () => {
  it("names the trigger for the signed-in user", () => {
    const { container } = render(() => <UserMenu user={ADA} onSignIn={() => {}} onSignOut={() => {}} />);
    expect(container.querySelector(".sui-popover-menu__trigger")!.getAttribute("aria-label")).toBe(
      "Account menu for Ada Lovelace",
    );
  });
  it("falls back to the email, then to a plain name when signed out", () => {
    expect(userMenuLabel({ name: " ", email: "ada@x.io" })).toBe("Account menu for ada@x.io");
    expect(userMenuLabel(undefined)).toBe("Account menu");
    const { container } = render(() => <UserMenu onSignIn={() => {}} onSignOut={() => {}} />);
    expect(container.querySelector(".sui-popover-menu__trigger")!.getAttribute("aria-label")).toBe("Account menu");
  });
});
