/**
 * Mode line bench: a whole page with a ModeLine at its foot. The three buttons
 * post a short message, one too long for a phone, and three in a row (the
 * newest wins). Nothing else on the page may move or be covered.
 *
 * The page takes the whole window, as an app does. Browser Back returns to the
 * gallery. Sample data only.
 */
import { type Component, createEffect, createSignal, For } from "solid-js";
import {
  AppTopBar,
  CompactCard,
  createModeLineMessages,
  EllipsisLabel,
  getPersistedTheme,
  GrowColumn,
  loadTheme,
  ModeLine,
  NarrowStack,
  NoWrapSublabel,
  PageShell,
  persistTheme,
  ScrollFillColumn,
  SegmentedControl,
  SmallOutlinedButton,
  SpreadRow,
  TextTitle,
  type ThemeId,
  WrapRow,
} from "../../../src";

export const meta = { label: "Mode line" };

const SAMPLE = {
  status: "Live · 3 running · 5 waiting",
  short: "Approved Harbour survey",
  long: "Harbour survey could not be saved: the server did not answer, so it will try again in 30 seconds",
  burst: ["Sent to Dana", "Moved to Friday", "Approved Harbour survey"],
  topics: [
    ["Harbour survey", "Running"],
    ["Crane inspection", "Waiting"],
    ["Berth schedule", "Running"],
    ["Pilot roster", "Waiting"],
    ["Fuel order", "Queued"],
    ["Tide tables", "Done"],
    ["Tug booking", "Waiting"],
    ["Gate repairs", "Running"],
    ["Buoy audit", "Waiting"],
    ["Dredging plan", "Queued"],
    ["Lighting check", "Waiting"],
    ["Mooring lines", "Done"],
  ],
} as const;

const THEMES: { value: ThemeId; label: string }[] = [
  { value: "hud", label: "Cyan" },
  { value: "m3-dark", label: "Dark" },
  { value: "m3-light", label: "Light" },
];

const ModeLineBench: Component = () => {
  const line = createModeLineMessages();
  const [theme, setTheme] = createSignal(getPersistedTheme());
  createEffect(() => {
    void loadTheme(theme());
    persistTheme(theme());
  });
  return (
    <PageShell
      topBar={
        <AppTopBar
          title={<TextTitle>Topics</TextTitle>}
          actions={
            <SegmentedControl
              aria-label="Theme"
              options={THEMES}
              value={theme()}
              onValueChange={(value) => setTheme(value as ThemeId)}
            />
          }
        />
      }
      controls={{
        start: (
          <WrapRow>
            <SmallOutlinedButton onClick={() => line.post(SAMPLE.short)}>
              Short
            </SmallOutlinedButton>
            <SmallOutlinedButton onClick={() => line.post(SAMPLE.long)}>
              Long
            </SmallOutlinedButton>
            <SmallOutlinedButton
              onClick={() =>
                SAMPLE.burst.forEach((text, i) => {
                  setTimeout(() => line.post(text), i * 600);
                })
              }
            >
              Three in a row
            </SmallOutlinedButton>
          </WrapRow>
        ),
      }}
      foot={<ModeLine status={SAMPLE.status} message={line.message()} />}
    >
      <ScrollFillColumn>
        <NarrowStack>
          <For each={SAMPLE.topics}>
            {([name, state]) => (
              <CompactCard>
                <GrowColumn>
                  <SpreadRow>
                    <EllipsisLabel>{name}</EllipsisLabel>
                    <NoWrapSublabel>{state}</NoWrapSublabel>
                  </SpreadRow>
                </GrowColumn>
              </CompactCard>
            )}
          </For>
        </NarrowStack>
      </ScrollFillColumn>
    </PageShell>
  );
};

export default ModeLineBench;
