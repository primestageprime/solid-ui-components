// dev/theme-switcher.tsx
import { trackedEffect } from "../src/internal/solid-compat";
import { type Component, For } from "solid-js";
import { createSignal } from "../src/internal/solid-compat";
import {
  getPersistedTheme,
  loadTheme,
  persistTheme,
  THEMES,
  type ThemeId,
} from "./load-theme";

export const ThemeSwitcher: Component = () => {
  const [theme, setTheme] = createSignal<ThemeId>(getPersistedTheme());

  trackedEffect(() => {
    const current = theme();
    loadTheme(current);
    persistTheme(current);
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
    </div>
  );
};
