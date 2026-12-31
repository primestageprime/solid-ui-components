import { createSignal } from "../../src/internal/solid-compat";
import { ThemePicker } from "../../src/components/ThemePicker";
import type { ThemeId } from "../../src/themes/manifest";

export function ThemePickerShowcase() {
  const [theme, setTheme] = createSignal<ThemeId>("hud");
  return (
    <div class="component-section">
      <h2>ThemePicker</h2>
      <div class="example-group">
        <h3>Composed</h3>
        <ThemePicker value={theme()} onChange={setTheme} />
      </div>
    </div>
  );
}
