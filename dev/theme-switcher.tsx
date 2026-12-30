// dev/theme-switcher.tsx
import { trackedEffect } from "../src/internal/solid-compat";
import { type Component, For } from "solid-js";
import { createSignal } from "../src/internal/solid-compat";
import {
  getPersistedTheme,
  loadTheme,
  persistTheme,
  setDocumentColor,
  THEMES,
  type ThemeId,
} from "./load-theme";

const COLOR_KEY = "sui-color";

const persistedColor = (): boolean => {
  try {
    return window.localStorage.getItem(COLOR_KEY) === "on";
  } catch {
    return false;
  }
};

export const ThemeSwitcher: Component = () => {
  const [theme, setTheme] = createSignal<ThemeId>(getPersistedTheme());
  // Monochrome is SUI's default (diddit #4675); this flips the whole gallery to
  // colour so every bench can be checked both ways.
  const [color, setColor] = createSignal<boolean>(persistedColor());

  trackedEffect(() => {
    const current = theme();
    loadTheme(current);
    persistTheme(current);
  });

  trackedEffect(() => {
    setDocumentColor(color());
    try {
      window.localStorage.setItem(COLOR_KEY, color() ? "on" : "off");
    } catch {
      // Persistence is best-effort.
    }
  });

  return (
    <div class="theme-switcher">
      <span class="theme-switcher__label">Theme</span>
      <select
        class="theme-switcher__select"
        value={theme()}
        onChange={(e) => setTheme(e.currentTarget.value as ThemeId)}
      >
        <For each={Object.values(THEMES)}>
          {(entry) => <option value={entry.id}>{entry.displayName}</option>}
        </For>
      </select>
      <label class="theme-switcher__label">
        <input type="checkbox" checked={color()} onChange={(e) => setColor(e.currentTarget.checked)} />
        {" Colour"}
      </label>
    </div>
  );
};
