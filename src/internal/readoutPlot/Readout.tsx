// Readout — what a mark says: its name, then a line per figure. The same
// words are the tooltip, the spoken line and the chart's text alternative.
import { type Component, For, Show } from "solid-js";
import { join, map } from "../../fn";
import { type CategoryLook, CategoryMark } from "../../components/CategoryMark";
import { ClusterRow, SpreadRow, TightStack } from "../../components/Layout";
import { SteadyMonoMeta, TextLabel, TextSublabel } from "../../components/Text";

export interface ReadoutRow {
  readonly label: string;
  readonly value: string;
  /** The category this line is about. */
  readonly look?: CategoryLook;
}

export interface MarkReadout {
  readonly title: string;
  readonly rows: readonly ReadoutRow[];
}

/** The readout as one line of text. */
export const readoutText = (r: MarkReadout): string =>
  join(", ", [
    r.title,
    ...map((row: ReadoutRow) => `${row.label}: ${row.value}`, r.rows),
  ]);

export const Readout: Component<{ readonly of: MarkReadout }> = (p) => (
  <TightStack>
    <TextLabel>{p.of.title}</TextLabel>
    <For each={p.of.rows}>
      {(row) => (
        <SpreadRow>
          <ClusterRow>
            <Show when={row.look}>
              {(look) => <CategoryMark look={look()} />}
            </Show>
            <TextSublabel>{row.label}</TextSublabel>
          </ClusterRow>
          <SteadyMonoMeta>{row.value}</SteadyMonoMeta>
        </SpreadRow>
      )}
    </For>
  </TightStack>
);
