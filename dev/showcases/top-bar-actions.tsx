// TopBarActions — the actions at the end of an app's top bar. Each case is a
// 56px bar. The dashed outline is the slot that the component fills.
import { type Component, createSignal, type JSX } from "solid-js";
import {
  TopBarActions,
  type ColorMode,
} from "../../src/components/TopBarActions";
import type { NotificationItem } from "../../src/components/NotificationCenter";
import type { UserMenuUser } from "../../src/components/UserMenu";
import { MutedBody, SectionTitle } from "../../src/components/Text";

const USER: UserMenuUser = { name: "Sam Rivera", email: "sam@example.com" };

const ITEMS: NotificationItem[] = [
  { id: "import", title: "Import finished", detail: "42 rows added", when: "2m", tone: "info" },
  { id: "rate", title: "Rate needs a review", when: "1d", tone: "warning", read: true },
];

/** A 56px bar with the slot at its end. `narrow` gives the slot 200px. */
const Bar: Component<{ id: string; narrow?: boolean; children: JSX.Element }> = (
  props,
) => (
  <div class="top-bar-actions-demo" data-case={props.id}>
    <div
      class="top-bar-actions-demo__slot"
      classList={{ "top-bar-actions-demo__slot--narrow": props.narrow }}
    >
      {props.children}
    </div>
  </div>
);

export const TopBarActionsShowcase: Component = () => {
  const [mode, setMode] = createSignal<ColorMode>("light");
  const [user, setUser] = createSignal<UserMenuUser | undefined>(USER);
  const [items, setItems] = createSignal(ITEMS);
  const [last, setLast] = createSignal("nothing yet");

  const changeMode = (next: ColorMode) => {
    setMode(next);
    setLast(`change mode to ${next}`);
  };
  const markAllRead = () => {
    setItems((all) => all.map((item) => ({ ...item, read: true })));
    setLast("mark all read");
  };
  const notifications = () => ({
    items: items(),
    onAction: (item: NotificationItem) => setLast(`open "${item.title}"`),
    onMarkAllRead: markAllRead,
  });
  const events = {
    onOpenSettings: () => setLast("open settings"),
    onSignIn: () => {
      setUser(USER);
      setLast("sign in");
    },
    onSignOut: () => {
      setUser(undefined);
      setLast("sign out");
    },
  };

  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>TopBarActions</SectionTitle>
        <MutedBody>
          The bell, the light/dark switch, Settings and the account menu. The
          component fills its slot (dashed) and packs its buttons at the end.
        </MutedBody>
        <Bar id="live">
          <TopBarActions
            notifications={notifications()}
            user={user()}
            mode={mode()}
            onModeChange={changeMode}
            {...events}
          />
        </Bar>
        <MutedBody>Last event: {last()}.</MutedBody>
      </div>

      <div class="example-group">
        <SectionTitle>No notifications</SectionTitle>
        <MutedBody>Leave the notifications group out and there is no bell.</MutedBody>
        <Bar id="no-notifications">
          <TopBarActions user={USER} mode="light" onModeChange={changeMode} {...events} />
        </Bar>
      </div>

      <div class="example-group">
        <SectionTitle>Signed out</SectionTitle>
        <Bar id="signed-out">
          <TopBarActions mode="light" onModeChange={changeMode} {...events} />
        </Bar>
      </div>

      <div class="example-group">
        <SectionTitle>Light mode, then dark mode</SectionTitle>
        <MutedBody>
          The switch draws the mode that a click gives: a moon in light mode, a
          sun in dark mode.
        </MutedBody>
        <Bar id="light">
          <TopBarActions user={USER} mode="light" onModeChange={changeMode} {...events} />
        </Bar>
        <Bar id="dark">
          <TopBarActions user={USER} mode="dark" onModeChange={changeMode} {...events} />
        </Bar>
      </div>

      <div class="example-group">
        <SectionTitle>Narrow slot (200px)</SectionTitle>
        <MutedBody>The Timeline page's slot. The buttons keep their size.</MutedBody>
        <Bar id="narrow" narrow>
          <TopBarActions
            notifications={notifications()}
            user={USER}
            mode="light"
            onModeChange={changeMode}
            {...events}
          />
        </Bar>
      </div>
    </div>
  );
};
