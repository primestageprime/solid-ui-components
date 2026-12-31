/**
 * Mode line bench: a whole page with a ModeLine at its foot. The three buttons
 * post a short message, one too long for a phone, and three in a row (the
 * newest wins). Nothing else on the page may move or be covered.
 *
 * The second group drops the connection: the ConnectionBar sits above the line,
 * which stays readable and still takes messages.
 *
 * The page takes the whole window, as an app does. Browser Back returns to the
 * gallery. Sample data only.
 */
import { trackedEffect, createSignal } from "../../../src/internal/solid-compat";
import { type Component, For } from "solid-js";
import {
  AppTopBar,
  CompactCard,
  ConnectionBar,
  type ConnectionNotice,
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
  SmallOutlinedButton,
  SpreadRow,
  TextTitle,
  TopBarActions,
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

type Connection = "up" | "warn" | "error";

const noticeOf = (
  connection: Connection,
  retry: () => void,
): ConnectionNotice | null =>
  connection === "up"
    ? null
    : connection === "warn"
      ? { tone: "warn", message: "Reconnecting to the server…" }
      : {
          tone: "error",
          message: "Can't reach the server.",
          detail: "Changes are not saved until it answers.",
          onRetry: retry,
        };

const ModeLineBench: Component = () => {
  const line = createModeLineMessages();
  const [connection, setConnection] = createSignal<Connection>("up");
  const [theme, setTheme] = createSignal(getPersistedTheme());
  trackedEffect(() => {
    void loadTheme(theme());
    persistTheme(theme());
  });
  return (
    <PageShell
      topBar={
        <AppTopBar
          title={<TextTitle>Topics</TextTitle>}
          actions={
            <TopBarActions
              user={{ name: "Dana Reyes", email: "dana@example.com" }}
              theme={{ value: theme(), onChange: setTheme }}
              onOpenSettings={() => {}}
              onSignIn={() => {}}
              onSignOut={() => {}}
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
      alerts={
        <WrapRow>
          <SmallOutlinedButton onClick={() => setConnection("warn")}>
            Reconnecting
          </SmallOutlinedButton>
          <SmallOutlinedButton onClick={() => setConnection("error")}>
            Disconnected
          </SmallOutlinedButton>
          <SmallOutlinedButton onClick={() => setConnection("up")}>
            Connected
          </SmallOutlinedButton>
        </WrapRow>
      }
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
      <ConnectionBar notice={noticeOf(connection(), () => setConnection("up"))} />
    </PageShell>
  );
};

export default ModeLineBench;
