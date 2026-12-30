// ============================================
// TabbedCard — Composite (Depth 2)
// Tags: shows:panel, shows:tabs, does:layout, data:scalar, role:container
// No CSS. Composes a Surface card, Stack regions and FlushDivider.
//
// A card that fills its cell and holds a tab strip, a rule and the open tab's
// body. The card has no padding of its own: the head and the body pad
// themselves, so the rule reaches both borders and the body starts at the rule.
// A pane's own dividers then join the rule.
//
// Without `tabs` (a page still loading, an empty one) there is no rule, and the
// lead and the body are one padded column.
//
// A ThreePanelLayout in the body takes no background: the card sets
// `--sui-three-panel-bg`, and its own ground shows through the panes.
// ============================================
import { children, type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { some } from "../../fn";
import { FlushDivider } from "../Divider";
import { createStack } from "../Layout";
import { createSurface } from "../Surface";

const Frame = createSurface({
  padding: "none",
  radius: "md",
  direction: "column",
  gap: "none",
  style: { height: "100%", "--sui-three-panel-bg": "transparent" },
});

/** The lead and the tab strip, at their own height. */
const Head = createStack({
  gap: "sm",
  style: { padding: "8px", "flex-shrink": "0" },
});

/** The open tab: it takes the height that is left, and starts at the rule. */
const TabBody = createStack({
  gap: "sm",
  style: { flex: "1", "min-height": "0", padding: "0 8px 8px" },
});

/** The whole card, with no strip. */
const PlainBody = createStack({
  gap: "sm",
  style: { flex: "1", "min-height": "0", padding: "8px" },
});

export interface TabbedCardProps {
  /** Lines above the strip: a file row, a warning about the whole card. */
  lead?: JSX.Element;
  /** The strip's row: the tabs, and the buttons at its end. */
  tabs?: JSX.Element;
  /** The open tab's body. */
  children: JSX.Element;
}

export const TabbedCard: Component<TabbedCardProps> = (props) => {
  // Resolved once: each read of a JSX prop makes a new element.
  const lead = children(() => props.lead);
  const tabs = children(() => props.tabs);
  const body = children(() => props.children);
  const hasTabs = () => some((node) => node != null && node !== false, tabs.toArray());
  return (
    <Frame>
      <Show
        when={hasTabs()}
        fallback={
          <PlainBody>
            {lead()}
            {body()}
          </PlainBody>
        }
      >
        <Head>
          {lead()}
          {tabs()}
        </Head>
        <FlushDivider aria-hidden="true" />
        <TabBody>{body()}</TabBody>
      </Show>
    </Frame>
  );
};
