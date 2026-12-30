// MutationToolbar — Composite (Depth 3). The header row of a "changes" panel:
// Tags: shows:toolbar, shows:button, shows:date, does:submit, does:pick, data:schedule, role:toolbar
// a title, the as-of chips that pick which change is being edited, and the
// panel's actions. Composes ChartTitleRow / ClusterRow (Layout), TextTitle /
// NoteText (Atomic), SmallSegmentedControl (the 28px chips, so they fit the 30px
// title row), Picker (the chips when the row has no room for them), Tooltip, the
// Buttons, Icon, and HotkeyButton, which is Depth 2. It owns no CSS.
//
// WHY IT EXISTS: the Scenario Board and Hourly Board benches built this row by
// hand, identically, and Thorcasting's payroll simulator did too, with a TODO
// naming the gap. One row, three copies.
//
// THE CHIPS OR A SENTENCE, NEVER AN EMPTY BAR. With no changes there is nothing
// to pick, and an empty segmented control is a control that cannot be
// operated, so `emptyNote` takes its slot. It is a hint about a missing INPUT,
// not `EmptyState`: the panel below still has content. On a phone the sentence has
// its own line under the title and the buttons, and the bar grows to show it all
// (`data-note-row`, Layout/phoneRow.css).
//
// AN ACTION IS OFFERED ONLY WHEN IT CAN ACT. Add, Reset and Save render only
// when their callback is passed, because a screen that has no Save (the
// Scenario Board commits on the fly) should not draw one. Delete removes the
// SELECTED change, so it renders only while one is selected — hidden rather
// than disabled, because the empty-state sentence already explains that state.
//
// THE CHANGE CARRIES ITS OWN REMOVAL (Peter, 2026-09-18). A Delete button in
// the corner names no victim: the reader has to look back at the chips to see
// what it would take. `onRemove` puts an × on the chip itself, where the thing
// being removed is the thing under the pointer, and the corner gets that much
// quieter. Reset shrinks to an icon for the same reason — one destructive
// word per row was already one too many.
import { effectOn, attrValue, mergeProps } from "../../internal/solid-compat";
import { ownedRef } from "../../internal/solid-compat";
import { type Component, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { find, map } from "../../fn";
import { createRowFold } from "../../internal/rowFold/createRowFold";
import {
  DangerButton,
  GhostButton,
  IconOnlyButton,
  PrimaryButton,
} from "../Button";
import { HotkeyButton } from "../HotkeyButton/HotkeyButton";
import { Icon } from "../Icon";
import { ChartTitleRow, ClusterRow, TightNoShrinkClusterRow } from "../Layout";
import { UnseenSizerBox } from "../Layout/variants";
import { Picker, type PickerOption } from "../Picker";
import { SmallSegmentedControl } from "../SegmentedControl";
import { NoteText, TextTitle } from "../Text";
import { Tooltip } from "../Tooltip";

/** One change the as-of chips can pick. `label` is what the chip reads. */
export interface MutationToolbarChange {
  readonly id: string;
  readonly label: string;
  /**
   * Opt THIS chip out of `onRemove`: it draws no × at all (not a disabled
   * one) and Delete on it does nothing — a change the app can't delete, such
   * as a hire flag. Default `true`. The chip keeps its own constant width
   * either way: a removable chip always reserves its × (the × only fades in),
   * and this one never has it, so hovering never reflows the row.
   */
  readonly removable?: boolean;
}

/** The toolbar's words. Presentational, so they are curried, never inline. */
export interface MutationToolbarLabels {
  add: string;
  reset: string;
  save: string;
  delete: string;
  /** Accessible name of the chip group. */
  chips: string;
}

export interface MutationToolbarProps {
  /** The panel's title, e.g. "Changes". */
  title: string;
  /** The changes, in the order the chips read. */
  changes: readonly MutationToolbarChange[];
  /** The change being edited, or `null` for none. */
  selected: string | null;
  /** Fires with the id of the chip picked. */
  onSelect: (id: string) => void;
  /** What stands in the chips' slot while there are no changes. Omit for a list that has no dates to pick. */
  emptyNote?: JSX.Element;
  /** Add. Omit and no Add button renders. */
  onAdd?: () => void;
  /** Grays Add, and its key does nothing. */
  addDisabled?: boolean;
  /** The word on Add when it is not `labels.add` ("Hire", "Add segment"). */
  addLabel?: string;
  /** Reset. Omit and no Reset button renders. */
  onReset?: () => void;
  /** Grays Reset — typically "nothing has changed yet". The button keeps its place. */
  resetDisabled?: boolean;
  /** Reset's tooltip and accessible name when it is not `labels.reset` ("Reset Hourly changes"). */
  resetLabel?: string;
  /** Save. Omit and no Save button renders. */
  onSave?: () => void;
  /** Disables Save — typically "nothing has changed since the last save". */
  saveDisabled?: boolean;
  /**
   * Remove one change from the chips. Each chip grows a × that fires this with
   * that chip's id — revealed on hover and on focus, always visible on a touch
   * screen, and reachable from the keyboard with Delete on the focused chip.
   *
   * The caller owns what happens to the selection: removing the selected
   * change leaves `selected` naming one that no longer exists, so pick the
   * next one in the same update.
   */
  onRemove?: (id: string) => void;
  /**
   * Delete the selected change from a button in the corner. Omit and no Delete
   * button renders.
   *
   * @deprecated Superseded by `onRemove`, which puts the removal on the chip
   * it removes instead of in a corner that names no victim. Still honoured for
   * screens that have not moved; prefer `onRemove` in new code.
   */
  onDelete?: (id: string) => void;
  /**
   * The key that presses Add from anywhere on the page, underlined in its
   * label. An open Modal blocks it. Curried, so every screen has the same key.
   */
  addHotkey?: string;
  /** The words. See `MutationToolbarLabels`. */
  labels?: Partial<MutationToolbarLabels>;
}

/** The words a toolbar uses unless a curry states its own. */
export const DEFAULT_MUTATION_TOOLBAR_LABELS: MutationToolbarLabels = {
  add: "Add",
  reset: "Reset",
  save: "Save",
  delete: "Delete",
  chips: "Change being edited",
};

interface ChangeChipsProps {
  label: string;
  changes: readonly MutationToolbarChange[];
  selected: string | null;
  onSelect: (id: string) => void;
  onRemove?: (id: string) => void;
}

/**
 * The as-of chips, all of them or a Picker. When the row has no room for every
 * chip, a cut-off chip can't be read or picked, so the whole bar becomes a
 * Picker with the same changes, and each row keeps its own × (Adlai's phone
 * rule: a row pages or folds, it never scrolls). The room is measured
 * (internal/rowFold); there is no breakpoint.
 */
const ChangeChips: Component<ChangeChipsProps> = (props) => {
  let box: HTMLDivElement | undefined;
  let sizer: HTMLDivElement | undefined;

  const fold = createRowFold({
    box: () => box,
    barWidth: (form) =>
      (form === "bar" ? box : sizer)?.getBoundingClientRect().width ?? 0,
  });
  effectOn(() => props.changes, fold.decide, { defer: true });

  const bar = () => (
    <SmallSegmentedControl
      options={map(
        (change: MutationToolbarChange) => ({
          value: change.id,
          label: change.label,
          removable: change.removable,
        }),
        props.changes,
      )}
      value={props.selected ?? ""}
      onValueChange={props.onSelect}
      onRemove={props.onRemove}
      aria-label={attrValue(props.label)}
    />
  );

  /** The × of one row. It has the chip's own words, and no × where the chip has none. */
  const RemoveChange: Component<{ option: PickerOption<string> }> = (row) => {
    const removable = () =>
      find((c: MutationToolbarChange) => c.id === row.option.id, props.changes)
        ?.removable !== false;
    return (
      <Show when={removable()}>
        <IconOnlyButton
          aria-label={`Remove ${row.option.label}`}
          title={`Remove ${row.option.label}`}
          onClick={() => props.onRemove?.(row.option.id)}
        >
          <Icon name="close" size="sm" />
        </IconOnlyButton>
      </Show>
    );
  };

  return (
    <Show
      when={fold.form() === "menu"}
      fallback={
        <TightNoShrinkClusterRow
          ref={ownedRef((el: HTMLDivElement) => {
            box = el;
          })}
        >
          {bar()}
        </TightNoShrinkClusterRow>
      }
    >
      <ClusterRow
        ref={ownedRef((el: HTMLDivElement) => {
          box = el;
        })}
      >
        <Picker
          label={props.label}
          options={map(
            (change: MutationToolbarChange) => ({ id: change.id, label: change.label }),
            props.changes,
          )}
          picked={props.selected}
          onPick={props.onSelect}
          rowAction={props.onRemove ? RemoveChange : undefined}
        />
        <UnseenSizerBox
          ref={ownedRef((el: HTMLDivElement) => {
            sizer = el;
          })}
          aria-hidden="true"
        >
          {bar()}
        </UnseenSizerBox>
      </ClusterRow>
    </Show>
  );
};

export const MutationToolbar: Component<MutationToolbarProps> = (props) => {
  const labels = (): MutationToolbarLabels => ({
    ...DEFAULT_MUTATION_TOOLBAR_LABELS,
    ...props.labels,
  });
  const addText = () => props.addLabel ?? labels().add;
  const resetText = () => props.resetLabel ?? labels().reset;
  const noteShows = () => props.changes.length === 0 && Boolean(props.emptyNote);
  return (
    <ChartTitleRow data-note-row={attrValue(noteShows() ? "" : undefined)}>
      <TextTitle>{props.title}</TextTitle>
      <Show when={props.changes.length > 0} fallback={<Show when={props.emptyNote}><NoteText data-row-note="">{props.emptyNote}</NoteText></Show>}>
        <ChangeChips
          label={labels().chips}
          changes={props.changes}
          selected={props.selected}
          onSelect={props.onSelect}
          onRemove={props.onRemove}
        />
      </Show>
      <ClusterRow>
        <Show when={props.onAdd}>
          {(add) => (
            <Show
              when={props.addHotkey}
              fallback={
                <GhostButton disabled={props.addDisabled ?? false} onClick={() => add()()}>
                  <Icon name="plus" size="sm" /> {addText()}
                </GhostButton>
              }
            >
              {(key) => (
                <HotkeyButton
                  size="sm"
                  hotkey={key()}
                  once
                  disabled={props.addDisabled ?? false}
                  onTrigger={() => add()()}
                >
                  {addText()}
                </HotkeyButton>
              )}
            </Show>
          )}
        </Show>
        {/* RESET IS A GLYPH, NOT A WORD. It is the row's least-used control
            and its most alarming one, and a word-width button spends the
            header's scarcest axis saying so. The `undo` hook is the arrow that
            goes BACK — `refresh` is the round one, which reads as "run it
            again". The tooltip and the accessible name are both `labels.reset`,
            so a curried vocabulary still owns the word even though the button
            no longer prints it. The Tooltip trigger is a span because a button
            inside a button is invalid HTML; the button carries the name. */}
        <Show when={props.onReset}>
          {(reset) => (
            <Tooltip content={resetText()} triggerAs="span">
              <IconOnlyButton
                aria-label={attrValue(resetText())}
                disabled={props.resetDisabled ?? false}
                onClick={() => reset()()}
              >
                <Icon name="undo" size="sm" />
              </IconOnlyButton>
            </Tooltip>
          )}
        </Show>
        <Show when={props.onSave}>
          {(save) => (
            <PrimaryButton
              disabled={props.saveDisabled ?? false}
              onClick={() => save()()}
            >
              {labels().save}
            </PrimaryButton>
          )}
        </Show>
        <Show when={props.onDelete !== undefined && props.selected}>
          {(selected) => (
            <DangerButton onClick={() => props.onDelete?.(selected())}>
              <Icon name="trash" size="sm" /> {labels().delete}
            </DangerButton>
          )}
        </Show>
      </ClusterRow>
    </ChartTitleRow>
  );
};

/** Props that are presentational — locked at curry time. */
export type MutationToolbarOverrides = Pick<MutationToolbarProps, "labels" | "addHotkey">;

/** Props left to the call site: data and callbacks only. */
export type MutationToolbarDataProps = Omit<
  MutationToolbarProps,
  keyof MutationToolbarOverrides
>;

/**
 * Curry the toolbar's words once, the way `createPairedMutationSliders` curries
 * its axes: the vocabulary belongs to the SCREEN ("Hire" rather than "Add"),
 * not to any one render of it.
 */
export function createMutationToolbar(
  defaults: MutationToolbarOverrides,
): Component<MutationToolbarDataProps> {
  return (props) => <MutationToolbar {...mergeProps(defaults, props)} />;
}

/**
 * The header of a builder's Changes panel. `A` presses Add on every builder,
 * so the key lives here and no page states it.
 */
export const ChangesToolbar: Component<MutationToolbarDataProps> =
  createMutationToolbar({ addHotkey: "a" });
