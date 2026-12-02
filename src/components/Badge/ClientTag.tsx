// ============================================
// ClientTag — Composed (Depth 2)
// Tags: shows:chip, shows:badge, does:view, data:scalar, role:inline
// Composes TagPill (the pill chrome and the label) and adds a colour slot: a
// dot before the pill and a 15% wash behind the label, both in one of the
// eight theme tokens --sui-client-1..8. Owns ClientTag.css as the same
// deliberate Depth-2 exception TagPill does: the dot-plus-slot chrome is
// intrinsic. The slot is applied through `data-slot`, never an inline style.
//
// Which slot: `tag.slot` when the caller pins one; otherwise `clientSlot(client,
// slots)` picks a stable slot from the slug (the consumer's `slots` map wins
// over the hash). SUI stays domain-neutral: it knows eight slots, not clients.
//
// State never by colour alone: the label IS the client name; the dot is
// aria-hidden. Nothing here is interactive and nothing moves.
//
// Monochrome by default (diddit #4675): the theme's --sui-client-1..8 rest as
// a lightness ramp of the theme's foreground hue (cyan shades in hud, #4681),
// so the slot still tells clients apart by lightness; `colored`
// (or an ancestor's data-sui-color="on") brings back the hues.
//
// NO curried variant — every prop is data (`client` / `slot` / `active`),
// the same data-only exemption as TagPill.
// ============================================
import type { Component } from "solid-js";
import { colorOptIn } from "../../themes/colorOptIn";
import { type ClientSlot, clientSlot } from "./clientSlot";
import { TagPill } from "./TagPill";
import "./ClientTag.css";

export interface ClientTagData {
  /** The client or project slug; also the pill's label. */
  client: string;
  /** Pin a colour slot (1..8). Absent: derived from the slug via clientSlot. */
  slot?: ClientSlot;
  /** Highlighted (e.g. matched the active filter). Data, not a style knob. */
  active?: boolean;
}

export interface ClientTagProps {
  tag: ClientTagData;
  /** The consumer's slug -> slot map, consulted when `tag.slot` is absent. */
  slots?: Readonly<Record<string, ClientSlot>>;
  /** Draw the slot in its hue instead of the resting shade ramp. Default: monochrome. */
  colored?: boolean;
}

export const ClientTag: Component<ClientTagProps> = (props) => {
  const slot = () => props.tag.slot ?? clientSlot(props.tag.client, props.slots);
  return (
    <span
      class="sui-client-tag"
      data-slot={slot()}
      classList={{ "sui-client-tag--active": props.tag.active }}
      {...colorOptIn(props.colored)}
    >
      <span class="sui-client-tag__dot" aria-hidden="true" />
      <TagPill tag={{ label: props.tag.client, active: props.tag.active }} />
    </span>
  );
};
