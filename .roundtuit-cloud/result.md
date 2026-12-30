BLOCKED

# The SUI part is done. Round to it and the follow-up topics need someone else

This session had only the SUI repository and no connectors, so it could not change round to it or file topics. Nothing is in production.

| Done when | State |
|---|---|
| SUI has one documented layout rule | Done on this branch, not on `staging` yet |
| Round to it follows it in production | Not started: needs its repository |
| A follow-up topic per other app | Not filed: text is ready below |

## What changed

- **The rule** is in `STYLE_GUIDE.md`, "The theme choice lives in Settings", with a short copy in `CONSUMER_AGENT_GUIDE.md`, which ships to the apps. The profile icon opens the settings menu, the theme choice is in it, and nothing else holds either.
- **The component** is the existing profile menu. `UserMenu`, `BarUserMenu` and `TopBarActions` take `theme={{ value, onChange }}` and list HUD, Material 3 and Material 3 (dark), with the current one marked.
- **The list** is a new export, `STOCK_THEMES`.
- **`TopBarActions` has no Settings gear in the bar any more.** Settings is the first row of the profile menu at every width. Apps that use it will see this at their next SUI update. Its `mode` (Light and Dark only) still works.

## What passed

- Full test suite (11,063 tests), both typechecks, lint, health and catalog, after merging the latest `staging`.
- Bundle budget and visual QA in the three themes on four showcases, before that last `staging` merge.
- The open menu in a real browser, in the three themes at 320 and 1280 px: right rows, right mark, picking a theme does not resize it.

## What is needed

1. **Land the SUI change.** Cherry-pick `db49287` then `5647b77` onto `staging`; both apply cleanly. Do not merge this branch: it also carries the cloud brief and hook files. The SUI release needs Adlai's yes, as the repo's rules say.
2. **Adopt it in round to it.** Give its profile menu `theme`, call `loadTheme` and `persistTheme` on a pick, and remove its other theme control. A saved theme outside the three marks no row, so move those people to HUD.
3. **File the topics below.**

## Worth knowing

- **Adlai should see one changed rule.** On 2026-12-24 Adlai asked for the same themes in every app, and the guide said to offer all of them. It now says the stock three, from Peter's words in this topic. Default and Colorblind-safe are therefore not in the menu. `ThemePicker` still lists every theme.
- **`design-system/` is out of date.** Its generator was crashing on `staging`; `db49287` fixes that. I did not commit the regenerated files, because they carry about 107,000 lines of older, unrelated changes. That needs its own commit.
- Veronica's persona file is not installed in cloud sessions; I used the copy in the brief.

## Topics to file

Same body for each:

> **Goal:** The theme switcher is in the settings menu that opens from the profile icon.
> **Done when:** the profile menu offers HUD, Material 3 light and Material 3 dark; a pick survives a reload; no other theme or Settings control is left on any page.
> **Already done:** the SUI rule and component (roundtuit #764).
> **Limits:** needs the SUI release that carries #764. Ship to staging, then stop before production.

App list from SUI's usage manifest (2026-12-15) and consumer guide; check it is current.

| Title | Starting point in the manifest |
|---|---|
| Move jtf-ui theme switcher into profile settings | uses `THEMES`, `loadTheme`, `RightPopoverMenu` |
| Move goose-ui theme switcher into profile settings | uses `THEMES`, `loadTheme`, `RightPopoverMenu` |
| Add thorcasting-ui theme switcher to profile settings | HUD only, by CSS import |
| Add amygdala-ui theme switcher to profile settings | HUD only, by CSS import |
| Add taskmaster-v2-ui theme switcher to profile settings | HUD only, by CSS import |
| Add dside-ui theme switcher to profile settings | Default theme by CSS import |
| Add migration-dashboard theme switcher to profile settings | Default theme by CSS import |
| Add rth-repair-portal theme switcher to profile settings | Default theme by CSS import |
| Add diddit-ui theme switcher to profile settings | not in the manifest |

`dside-work` and `jtf-rust` show no theme use, and `wellappoint-ui` does not use SUI, so they have no topic here.
