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
import { type Component, type JSX, Show } from "solid-js";
import { ScenarioGlyph, SmStatusBadge } from "../Badge";
import { ActionSlot, ClusterRow, NarrowStack, SpreadRow } from "../Layout";
import { CompactSurface } from "../Surface";
import { TextLabel, TextSublabel } from "../Text";

export const SeriesMark: Component<{ readonly color: string | null }> = (
  props,
) => (
  <ScenarioGlyph
    shape="square"
    color={props.color ?? "var(--sui-text-muted)"}
    filled={props.color !== null}
  />
);

export interface ControlCardProps {
  readonly id: string;
  readonly name: string;
  readonly nameHint?: string;
  /** The colour of the thing in its chart; null when the chart does not draw
   *  it. Omitted, the card has no mark. */
  readonly seriesColor?: string | null;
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
  <ActionSlot data-control-card={props.id}>
    <CompactSurface>
      <NarrowStack>
        <SpreadRow>
          <ClusterRow>
            <Show when={props.seriesColor !== undefined}>
              <SeriesMark color={props.seriesColor ?? null} />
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
