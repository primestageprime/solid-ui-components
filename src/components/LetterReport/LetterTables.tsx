// ============================================
// LetterChangeTable, LetterAddUp — Atomic (Depth 1)
// Tags: shows:table, does:view, data:table, role:section
// Drawn by LetterReport.css; no component imports. The tables of a
// LetterTablePage. Every word and figure is the app's; nothing here adds.
// ============================================
import { type Component, For, Match, Show, Switch } from "solid-js";
import { cutTo } from "./cutTo";
import "./LetterReport.css";

/** One line of the table: the head of a group with its total, a change, or the
 *  words for a group that has none. */
export type LetterChangeLine =
  | {
      readonly kind: "group";
      readonly title: string;
      readonly total: string;
      /** The first group of the whole list has no rule above it. */
      readonly first: boolean;
    }
  | {
      readonly kind: "change";
      readonly title: string;
      readonly detail: string;
      readonly from: string;
      readonly effect: string;
    }
  | { readonly kind: "empty"; readonly text: string };

type LineOf<K extends LetterChangeLine["kind"]> = Extract<
  LetterChangeLine,
  { kind: K }
>;
const as = <K extends LetterChangeLine["kind"]>(
  kind: K,
  line: LetterChangeLine,
): LineOf<K> | false => line.kind === kind && (line as LineOf<K>);

export interface LetterChangeTableProps {
  readonly columns: readonly [string, string, string];
  /** The lines that stand on this page. */
  readonly lines: readonly LetterChangeLine[];
}

const ChangeLine: Component<{ readonly line: LetterChangeLine }> = (props) => (
  <Switch>
    <Match when={as("group", props.line)}>
      {(line) => (
        <>
          <div
            class="sui-letter__group sui-letter__group--name"
            classList={{ "sui-letter__group--ruled": !line().first }}
          >
            {line().title}
          </div>
          <div
            class="sui-letter__group sui-letter__number"
            classList={{ "sui-letter__group--ruled": !line().first }}
          >
            {line().total}
          </div>
        </>
      )}
    </Match>
    <Match when={as("change", props.line)}>
      {(line) => (
        <>
          <div class="sui-letter__cell" data-letter="change">
            <div class="sui-letter__change-title">
              {cutTo(line().title, 72)}
            </div>
            <div class="sui-letter__change-detail">
              {cutTo(line().detail, 108)}
            </div>
          </div>
          <div class="sui-letter__cell">{cutTo(line().from, 16)}</div>
          <div class="sui-letter__cell sui-letter__number sui-letter__strong">
            {line().effect}
          </div>
        </>
      )}
    </Match>
    <Match when={as("empty", props.line)}>
      {(line) => <div class="sui-letter__empty">{line().text}</div>}
    </Match>
  </Switch>
);

/** What changed, from when, and how much each change moves the result. */
export const LetterChangeTable: Component<LetterChangeTableProps> = (props) => (
  <div class="sui-letter__table" data-letter="change-table">
    <div class="sui-letter__column">{props.columns[0]}</div>
    <div class="sui-letter__column">{props.columns[1]}</div>
    <div class="sui-letter__column sui-letter__number">{props.columns[2]}</div>
    <For each={props.lines}>{(line) => <ChangeLine line={line} />}</For>
  </div>
);

export interface LetterAddUpLine {
  readonly label: string;
  readonly value: string;
}

export interface LetterAddUpProps {
  /** The start and every step, in order. */
  readonly steps: readonly LetterAddUpLine[];
  readonly total: LetterAddUpLine;
  /** A quiet line under the total. */
  readonly after?: LetterAddUpLine;
}

/** How a start and its steps come to a total. The app states every figure. */
export const LetterAddUp: Component<LetterAddUpProps> = (props) => (
  <div class="sui-letter__add-up" data-letter="add-up">
    <For each={props.steps}>
      {(step) => (
        <div class="sui-letter__step">
          <div>{step.label}</div>
          <div>{step.value}</div>
        </div>
      )}
    </For>
    <div class="sui-letter__step sui-letter__step--total">
      <div>{props.total.label}</div>
      <div class="sui-letter__total">{props.total.value}</div>
    </div>
    <Show when={props.after}>
      {(line) => (
        <div class="sui-letter__step sui-letter__soft">
          <div>{line().label}</div>
          <div>{line().value}</div>
        </div>
      )}
    </Show>
  </div>
);
