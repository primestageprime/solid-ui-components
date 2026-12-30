import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { afterEach, describe, expect, it, vi } from "vitest";
import { THEMES, type ThemeId } from "../../themes/manifest";
import { ThemePicker } from "./ThemePicker";

afterEach(cleanup);

const names = Object.values(THEMES).map((t) => t.displayName);
const pressed = () =>
  screen
    .getAllByRole("button")
    .filter((b) => b.getAttribute("aria-pressed") === "true")
    .map((b) => b.textContent);

describe("ThemePicker", () => {
  it("draws one button per theme, by display name, in order", () => {
    render(() => <ThemePicker value="hud" onChange={() => {}} />);
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(
      names,
    );
  });

  it("marks only the current theme, and follows a change from outside", () => {
    const [value, setValue] = createSignal<ThemeId>("hud");
    render(() => <ThemePicker value={value()} onChange={() => {}} />);
    expect(pressed()).toEqual([THEMES.hud.displayName]);
    expect(
      screen.getByText(THEMES.hud.displayName).closest("button")?.classList,
    ).toContain("sui-btn--active");
    setValue("default");
    expect(pressed()).toEqual([THEMES.default.displayName]);
  });

  it("reports the pressed theme and leaves the choice to the app", () => {
    const onChange = vi.fn();
    render(() => <ThemePicker value="hud" onChange={onChange} />);
    fireEvent.click(screen.getByText(THEMES.default.displayName));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("default");
    expect(pressed()).toEqual([THEMES.hud.displayName]);
  });
});
