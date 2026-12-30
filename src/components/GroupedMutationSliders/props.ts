// The public prop types of GroupedMutationSliders. Types only — the component
// is in GroupedMutationSliders.tsx, which re-exports these names unchanged.
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { GroupedMeasureAxes } from "./axes";
import type { GroupedMeasureIndex, GroupedMutationEntity } from "./groups";
import type { GroupedMutationSliderLabels } from "./labels";

export interface GroupedMutationSlidersProps {
  /** One COLUMN of dials per entity, drawn in the order given — that order is
   *  the reading order. */
  entities: readonly GroupedMutationEntity[];
  /**
   * The measures, described ONCE for the whole row: each one's name, unit,
   * grid, scale and captioned group.
   *
   * At the COMPONENT rather than on every entity, because "the fourth dial is
   * an annual discount percentage" is a fact about the row. Repeating it per
   * entity would be a fact that can disagree with itself, and a row whose
   * columns disagreed about their own scale is a row that cannot be read
   * across — which is the only thing a row of dials is for.
   *
   * Position for position with each entity's `measures`.
   */
  axes: GroupedMeasureAxes;
  /**
   * Called when a drag or a thumb-moving key changes one MEASURE of one entity.
   * The value is already clamped into that measure's allowed range — this never
   * emits a figure the range does not permit.
   *
   * The index says WHICH measure, and it is the difference between this
   * component and a row of single dials: a consumer that ignored it would write
   * a seat count into a discount.
   */
  onChange: (id: string, measure: GroupedMeasureIndex, value: number) => void;
  /**
   * Called ONCE when a gesture COMMITS — the pointer is released, or an arrow
   * key has finished its step. Clamped exactly as `onChange` is.
   *
   * `onChange` fires on every intermediate unit of a drag, which is what a
   * readout wants and what anything EXPENSIVE does not. Take this one for
   * persistence, derived state, or anything that recomputes — including the
   * `summary` below, if computing it is not free.
   */
  onChangeEnd?: (
    id: string,
    measure: GroupedMeasureIndex,
    value: number,
  ) => void;
  /**
   * The CONSUMER'S one-line reading of a whole entity, printed under every
   * dial — `"$5.9k/mo"` for 120 monthly seats at $15 plus 60 annual ones at
   * 85% of that.
   *
   * This component runs no arithmetic across the measures and could not: their
   * units are unrelated by construction, so what they mean TOGETHER is
   * knowledge only the consumer has. Omitted, the line is not drawn at all
   * rather than drawn empty — that is a decision every column in the row makes
   * the same way, so it cannot cause a jump.
   *
   * Return `""` for an entity that has nothing to say and the space is kept.
   */
  summary?: (entity: GroupedMutationEntity) => string;
  /**
   * The words a column says on the consumer's behalf — the two footer actions
   * and the readout for a measure with no prior amount.
   *
   * OPTIONAL, defaulting to `"Remove"` / `"Restore"` / `"New"`. This component
   * knows nothing about what its entities ARE, so it cannot know whether taking
   * one out is called discontinuing, cancelling or terminating.
   *
   * The GROUP CAPTIONS are not here: they are nouns attached to particular
   * measures, so they ride on `axes` beside the measures they caption.
   */
  labels?: GroupedMutationSliderLabels;
  /**
   * Called when the ⊗ under a column is pressed. Omitted, no ⊗ is drawn and a
   * removed entity still reads as removed by its struck-through name.
   *
   * An entity is REMOVED when EVERY one of its measures has `value: null`;
   * there is no separate flag, because a flag beside N nullable values would be
   * a second copy of the same truth that can disagree with itself.
   */
  onRemove?: (id: string) => void;
  /**
   * Called when the ↺ under a REMOVED entity is pressed. Omitted, no ↺ is drawn
   * and a removed entity has no way back — the right shape for a consumer whose
   * scenarios are append-only.
   *
   * What "restore" MEANS is the consumer's: this component holds no memory of
   * what the entity was worth before it was removed, and inventing one would
   * put a second, stale copy of the truth inside the widget.
   */
  onRestore?: (id: string) => void;
  /**
   * Which entities are SELECTED, by id. Controlled when supplied.
   *
   * Omitted, the component keeps the selection itself — a consumer who only
   * wants the pinning behaviour should not have to hold state to get it.
   */
  selected?: readonly string[];
  /**
   * Called when a name is clicked, with the WHOLE new selection rather than the
   * id that changed — a caller storing a list should not have to reimplement
   * the toggle to keep up with it.
   */
  onSelectionChange?: (ids: readonly string[]) => void;
  /** Called by the `+` at the end of the row. Omitted, no `+` is drawn. */
  onAdd?: () => void;
  /**
   * What each ENTITY's column — its name and all its dials — is drawn inside:
   * a light background that sets one license config apart from the next
   * (Peter, 2026-09-25). `MutationSliders`' `itemFrame`, one level up. Omitted,
   * the row renders exactly as before.
   *
   * A component rather than a colour, so the look stays a variant's business.
   * Use a borderless, padding-free frame (`ItemTintSurface`): the frame then
   * costs no width and the paging arithmetic is unchanged.
   */
  entityFrame?: Component<{ children?: JSX.Element }>;
  /**
   * Draw each entity's name over its dials. Default `true`. Set `false` for a
   * row that holds ONE entity whose name the surrounding panel already shows —
   * a detail view — so the name is not said twice.
   */
  showNames?: boolean;
  /**
   * FILL (owner, 2026-12-09): each dial takes the height its column leaves,
   * down to `MIN_FILL_DIAL_HEIGHT` (96px), the same rule as `MutationSliders`'
   * filling dials. Put the row in a box of definite height. Default `false`:
   * the dials draw at 260px with a 180px floor.
   */
  fill?: boolean;
}

/**
 * What a curried variant locks: the two PRESENTATIONAL decisions.
 *
 * `axes` carries every per-measure style decision there is — the unit, the
 * name, the grid, the scale and the caption — and all five are properties of
 * the CONSUMER'S WORLD rather than of a given row. `labels` is the vocabulary.
 * Everything else — the entities, the selection, the summary and every
 * callback — is DATA, and stays at the call site.
 */
export type GroupedMutationSlidersOverrides = Pick<
  GroupedMutationSlidersProps,
  "axes" | "labels" | "entityFrame" | "showNames" | "fill"
>;

/** What a curried variant exposes: everything except the curried overrides. */
export type GroupedMutationSlidersDataProps = Omit<
  GroupedMutationSlidersProps,
  keyof GroupedMutationSlidersOverrides
>;
