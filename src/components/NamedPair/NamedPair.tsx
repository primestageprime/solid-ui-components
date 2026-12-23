// ============================================
// NamedPair — Composite (Depth 3)
// Tags: shows:header, shows:badge, shows:button, does:edit, does:click, data:pair, role:toolbar
// Owns zero CSS files and zero inline style={} (STYLE_GUIDE Layout Purity —
// composes curried Primitives only).
//
// What the reader works on, for SubHeader's `start`: one name, or two that are
// compared, then the state of the work and its Save and Undo.
//
//   ● Busy summer [Primary] and ● Quiet winter [Secondary]  Not saved  [Save] Undo
//
// A click on a name edits it. Both names carry the badge that OutcomeCards puts
// on the same two cards.
//
// Data-only: every prop is call-site data, so there is no factory.
// ============================================
import { type Component, Show } from "solid-js";
import { ScenarioGlyph } from "../Badge";
import { SmallGhostButton, SmallPrimaryButton } from "../Button";
import { EditableTitle } from "../EditableTitle";
import { HugClusterRow } from "../Layout";
import { type PairPlace, PairPlaceBadge } from "../OutcomeCards/pairPlace";
import { TextSublabel } from "../Text";

export interface NamedItem {
  readonly id: string;
  readonly name: string;
  /** The colour that identifies it on the page (any CSS colour). */
  readonly color: string;
}

export interface NamedPairProps {
  /** Nothing chosen, one thing, or the primary and then the secondary. */
  chosen:
    | readonly []
    | readonly [primary: NamedItem]
    | readonly [primary: NamedItem, secondary: NamedItem];
  /** Shown when nothing is chosen: "No scenario selected". */
  emptyLabel: string;
  onRename: (id: string, name: string) => void;
  /** Who is here, or what happens to a change: "Sara is here, so each change
   *  is saved". */
  status?: string;
  /** Omit while each change saves itself. */
  save?: { readonly waiting: boolean; readonly onSave: () => void };
  undo: { readonly canUndo: boolean; readonly onUndo: () => void };
}

const Named: Component<{
  item: NamedItem;
  place: PairPlace;
  onRename: (id: string, name: string) => void;
}> = (props) => (
  <>
    <ScenarioGlyph color={props.item.color} shape="circle" filled />
    <EditableTitle
      title={props.item.name}
      onChange={(name) => props.onRename(props.item.id, name)}
    />
    <PairPlaceBadge place={props.place} held />
  </>
);

export const NamedPair: Component<NamedPairProps> = (props) => (
  <HugClusterRow>
    <Show
      when={props.chosen[0]}
      fallback={<TextSublabel>{props.emptyLabel}</TextSublabel>}
    >
      {(primary) => (
        <Named item={primary()} place="primary" onRename={props.onRename} />
      )}
    </Show>
    <Show when={props.chosen[1]}>
      {(secondary) => (
        <>
          <TextSublabel>and</TextSublabel>
          <Named
            item={secondary()}
            place="secondary"
            onRename={props.onRename}
          />
        </>
      )}
    </Show>
    <Show when={props.status}>
      {(status) => <TextSublabel>{status()}</TextSublabel>}
    </Show>
    <Show when={props.save}>
      {(save) => (
        <SmallPrimaryButton
          disabled={!save().waiting}
          onClick={() => save().onSave()}
        >
          Save
        </SmallPrimaryButton>
      )}
    </Show>
    <SmallGhostButton
      disabled={!props.undo.canUndo}
      onClick={() => props.undo.onUndo()}
    >
      Undo
    </SmallGhostButton>
  </HugClusterRow>
);
