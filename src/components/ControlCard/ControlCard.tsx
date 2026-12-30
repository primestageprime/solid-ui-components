// ============================================
// ControlCard — Composite (Depth 2)
// Tags: shows:card, shows:text, shows:badge, does:view, data:scalar, role:row
// Owns zero CSS files and zero inline style={}.
//
// One group of controls in a narrow column: a mark, a name with its badge,
// the buttons at the end of the name's row, then the controls and a faint
// line. A card keeps its height, so the list it stands in scrolls and does
// not squeeze it.
//
// SeriesMark is the square before the name: the colour a chart draws the
// thing in, or an outline when the chart does not draw it, so the name keeps
// its place.
// ============================================
import { attrValue } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ScenarioGlyph, SmStatusBadge } from "../Badge";
import type { Shape } from "../Chart/shapes";
import { ActionSlot, ClusterRow, NarrowStack, SpreadRow } from "../Layout";
import { CompactSurface } from "../Surface";
import { TextLabel, TextSublabel } from "../Text";

export interface SeriesMarkValue {
  /** The colour of the thing in its chart; null when the chart does not draw
   *  it. */
  readonly color: string | null;
  /** The thing's own shape. Default: a square. */
  readonly shape?: Shape;
}

export const SeriesMark: Component<SeriesMarkValue> = (props) => (
  <ScenarioGlyph
    shape={props.shape ?? "square"}
    color={props.color ?? "var(--sui-text-muted)"}
    filled={props.color !== null}
  />
);

export interface ControlCardProps {
  readonly id: string;
  readonly name: string;
  readonly nameHint?: string;
  /** How a chart draws the thing. Omitted, the card has no mark. */
  readonly mark?: SeriesMarkValue;
  /** "Changed", "New" or "Removed"; empty for none. */
  readonly badge?: string;
  /** The buttons or the switch at the end of the name's row. */
  readonly actions?: JSX.Element;
  readonly children?: JSX.Element;
  /** The faint line under the controls; empty for none. */
  readonly note?: string;
  readonly noteHint?: string;
}

export const ControlCard: Component<ControlCardProps> = (props) => (
  <ActionSlot data-control-card={attrValue(props.id)}>
    <CompactSurface>
      <NarrowStack>
        <SpreadRow>
          <ClusterRow>
            <Show when={props.mark}>
              {(mark) => <SeriesMark {...mark()} />}
            </Show>
            <TextLabel title={props.nameHint}>{props.name}</TextLabel>
            <Show when={props.badge}>
              {(words) => <SmStatusBadge variant="info" label={words()} />}
            </Show>
          </ClusterRow>
          <ClusterRow>{props.actions}</ClusterRow>
        </SpreadRow>
        {props.children}
        <Show when={props.note}>
          {(words) => (
            <TextSublabel title={props.noteHint}>{words()}</TextSublabel>
          )}
        </Show>
      </NarrowStack>
    </CompactSurface>
  </ActionSlot>
);
