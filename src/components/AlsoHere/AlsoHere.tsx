// ============================================
// AlsoHere — Composite (Depth 2)
// Tags: shows:avatar, shows:tooltip, does:hover, data:participants, role:inline
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only).
//
// Who else has this page open: their initials in circles, up to three, then
// "+2" for the rest. A hover or the keyboard shows every full name. Nothing in
// it takes a click. With nobody else it draws nothing, so it leaves no gap.
//
// The app gives the list with the reader and the duplicates already out, in the
// order to show. AppTopBar has the place for it: `beforeActions`.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { type Component, For, Show, createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
import { join, map } from "../../fn";
import { TightClusterRow } from "../Layout";
import { createParticipantAvatar, deriveInitials } from "../ParticipantAvatar";
import { createText } from "../Text";
import { Tooltip } from "../Tooltip";

/** One other person. */
export interface OtherPerson {
  readonly id: string;
  readonly name: string;
}

export interface AlsoHereProps {
  /** Everyone else on the page, without the reader and without duplicates. */
  others: readonly OtherPerson[];
}

/** The most circles with initials. The rest are one "+N" circle. */
const MOST_SHOWN = 3;

const NeutralAvatar = createParticipantAvatar({
  size: "md",
  color: "var(--sui-border)",
});
const FocusableNames = createText({ as: "span" });

export const AlsoHere: Component<AlsoHereProps> = (props) => {
  const names = createMemo(() => map((p: OtherPerson) => p.name, props.others));
  const initials = createMemo(() => deriveInitials(names()));
  const allNames = () => join(", ", names());
  // The whole group is one stop for the keyboard and one picture for a screen
  // reader. The circles inside are hidden from it.
  const Group: Component<JSX.HTMLAttributes<HTMLSpanElement>> = (trigger) => (
    <FocusableNames
      {...trigger}
      role="img"
      tabindex={0}
      aria-label={`Also here: ${allNames()}`}
    />
  );
  return (
    <Show when={props.others.length > 0}>
      <Tooltip content={allNames} triggerAs={Group}>
        <TightClusterRow>
          <For each={props.others.slice(0, MOST_SHOWN)}>
            {(person) => <NeutralAvatar initials={initials().get(person.name)} />}
          </For>
          <Show when={props.others.length > MOST_SHOWN}>
            <NeutralAvatar initials={`+${props.others.length - MOST_SHOWN}`} />
          </Show>
        </TightClusterRow>
      </Tooltip>
    </Show>
  );
};
