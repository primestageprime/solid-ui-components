// TopBarActions — the actions at the end of an app's top bar. Each case is a
// 56px bar. The dashed outline is the component itself.
import { attrValue } from "../../src/internal/solid-compat";
import { type Component, Show } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import type { JSX } from "@solidjs/web";
import {
  SpreadTopBarActions,
  TopBarActions,
  type ColorMode,
} from "../../src/components/TopBarActions";
import type { NotificationItem } from "../../src/components/NotificationCenter";
import type { UserMenuUser } from "../../src/components/UserMenu";
import type { ThemeId } from "../../src/themes/manifest";
import { GrowBox } from "../../src/components/Layout";
import { OverflowNav, type OverflowNavItem } from "../../src/components/OverflowNav";
import { ThreeSlotRow } from "../../src/components/ThreeSlotRow";
import { MutedBody, PageTitle, SectionTitle } from "../../src/components/Text";

const USER: UserMenuUser = { name: "Sam Rivera", email: "sam@example.com" };

const ITEMS: NotificationItem[] = [
  { id: "import", title: "Import finished", detail: "42 rows added", when: "2m", tone: "info" },
  { id: "rate", title: "Rate needs a review", when: "1d", tone: "warning", read: true },
];

const NAV: OverflowNavItem[] = [
  { id: "briefing", label: "Briefing" },
  { id: "scenarios", label: "Scenarios" },
  { id: "timeline", label: "Timeline", active: true },
];

/** A 56px top bar: brand, nav, then the actions in the end slot, which is as
 *  wide as the actions. `narrow` is a 200px bar with the actions only. */
const Bar: Component<{ id: string; narrow?: boolean; children: JSX.Element }> = (
  props,
) => (
  <div
    class={["top-bar-actions-demo", { "top-bar-actions-demo--narrow": props.narrow }]}
    data-case={attrValue(props.id)}
  >
    <GrowBox>
      <ThreeSlotRow
        start={props.narrow ? undefined : <PageTitle>Thorcasting</PageTitle>}
        center={
          <Show when={!props.narrow}>
            <GrowBox>
              <OverflowNav items={NAV} />
            </GrowBox>
          </Show>
        }
        end={props.children}
      />
    </GrowBox>
  </div>
);

export const TopBarActionsShowcase: Component = () => {
  const [theme, setTheme] = createSignal<ThemeId>("hud");
  const [user, setUser] = createSignal<UserMenuUser | undefined>(USER);
  const [items, setItems] = createSignal(ITEMS);
  const [last, setLast] = createSignal("nothing yet");

  const changeMode = (next: ColorMode) => {
    setLast(`change mode to ${next}`);
  };
  const changeTheme = (next: ThemeId) => {
    setTheme(next);
    setLast(`change theme to ${next}`);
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
          The bell and the account menu, which holds Settings and the theme
          choice. The component (dashed) is exactly as big as its buttons. The
          bar places it at the end.
        </MutedBody>
        <Bar id="live">
          <TopBarActions
            notifications={notifications()}
            user={user()}
            theme={{ value: theme(), onChange: changeTheme }}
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
        <SectionTitle>Extra pages in the account menu</SectionTitle>
        <MutedBody>The rows are links under their own heading. Sign out stays last.</MutedBody>
        <Bar id="menu-pages">
          <TopBarActions
            user={USER}
            mode="light"
            menuPages={{
              label: "Dev",
              children: [
                { href: "#/top-bar-actions", label: "Workshop" },
                { href: "#/app-top-bar", label: "Import cases" },
              ],
            }}
            currentPage="#/top-bar-actions"
            onModeChange={changeMode}
            {...events}
          />
        </Bar>
      </div>

      <div class="example-group">
        <SectionTitle>Light and Dark only</SectionTitle>
        <MutedBody>For an app that has not moved to the stock themes.</MutedBody>
        <Bar id="light">
          <TopBarActions user={USER} mode="light" onModeChange={changeMode} {...events} />
        </Bar>
        <Bar id="dark">
          <TopBarActions user={USER} mode="dark" onModeChange={changeMode} {...events} />
        </Bar>
      </div>

      <div class="example-group">
        <SectionTitle>Spread, while there is room</SectionTitle>
        <MutedBody>
          Thorcasting only. In an AppTopBar the two buttons go into the account
          menu before the first page tab folds.
        </MutedBody>
        <Bar id="spread">
          <SpreadTopBarActions
            notifications={notifications()}
            user={USER}
            mode="light"
            onModeChange={changeMode}
            {...events}
          />
        </Bar>
      </div>

      <div class="example-group">
        <SectionTitle>Narrow bar (200px)</SectionTitle>
        <MutedBody>The width of the Timeline page's old slot. The buttons keep their size.</MutedBody>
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
