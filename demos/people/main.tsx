// The People bench on its own page, so it opens on a phone (roundtuit #1003).
// Build: npx vite build --config demos/people/vite.config.ts
import { createSignal } from "solid-js";
import { render } from "solid-js/web";
import { SmallSegmentedControl, SpacedStack } from "../../src";
import { loadTheme, type ThemeId } from "../../src/themes/loader";
import PeopleAccessBench from "../../dev/showcases/workshop/people-access";

const THEME_OPTIONS = [
  { value: "hud", label: "Cyan" },
  { value: "m3-dark", label: "Dark" },
  { value: "m3-light", label: "Light" },
];

const Page = () => {
  const asked = new URLSearchParams(location.search).get("theme");
  const [theme, setTheme] = createSignal(
    THEME_OPTIONS.some((t) => t.value === asked) ? asked! : "hud",
  );
  loadTheme(theme() as ThemeId);
  return (
    <SpacedStack>
      <SmallSegmentedControl
        aria-label="Theme"
        options={THEME_OPTIONS}
        value={theme()}
        onValueChange={(id) => {
          setTheme(id);
          loadTheme(id as ThemeId);
        }}
      />
      <PeopleAccessBench />
    </SpacedStack>
  );
};

render(() => <Page />, document.getElementById("root")!);
