BLOCKED

The mode line is built in SUI and mocked on a whole page. Toasts in the roundtuit HUD are **not** replaced yet: the HUD is not in this repository, and this session may push only its own branch.

## What is needed

1. **Peter's OK on the look.** Open the bench: `npm run dev`, then Workshop > Mode line (`#workshop:mode-line`). It switches between cyan, Material dark and Material light.
2. **Someone to land the branch** `claude/roundtuit-727-mya9lbrf` on SUI `staging`, then release it. It starts from `main` at 0.315.0.
3. **A HUD topic**, after the release:
   - Make `const line = createModeLineMessages()` once, where the HUD's shell is.
   - Pass `<ModeLine status=… message={line.message()} />` as `foot` to `PageShell`, or as the last child of `AppShell`.
   - Turn each `showToast({ title })` into `line.post(title)`, and remove `ToastRegion` and `ToastList`.
   - A toast with buttons, or an error the reader must act on, belongs on the page instead. A mode line message goes away by itself.

## Choices made, all visible in the mock

- **How long a message stays:** 3 to 7 seconds, by its length.
- **Several at once:** the newest replaces the one before it. There is no queue.
- **Status on the line:** the mock shows "Live · 3 running · 5 waiting". Each app chooses its own words.
- **Place:** status at the left, message at the right. On a phone the status steps aside while a message shows.
- **Too long:** the message ends in an ellipsis. A hover shows it whole, but a phone has no way to, so keep messages under about 45 characters.
- **Colour:** no red, amber or green. Status is in the softer shade, the message in the bright one.

## What changed

- New: `ModeLine` and `createModeLineMessages`, with tests, showcase, catalog entry and the bench `dev/showcases/workshop/mode-line.tsx`.
- `PageShell` and `ScrollingPageShell` take `foot`.
- `AppShell` is `100dvh` high instead of `100vh`, for every app that uses it. On a phone, `100vh` can put the foot under the browser's own bar.
- `Toast` still works. Its catalog entry now points to `ModeLine` for brief messages.

## What passed

- Full suite with coverage: 10,071 tests in 865 files. Lint, both typechecks, health, execution coverage, catalog, build and bundle budget also pass.
- In Chromium, the positions of the 78 boxes on the mock page were sampled while messages came, stayed and went, and none moved. Cyan at 320, 390 and 1280 px; Material dark at 1280; Material light at 390 and 1280.
- Not tested on a real phone.

## Gaps

- `ConnectionBar` is pinned over the foot of the window, so it covers the mode line while an app is disconnected.
- The persona file was not installed in this session. The copy in the brief was used.
