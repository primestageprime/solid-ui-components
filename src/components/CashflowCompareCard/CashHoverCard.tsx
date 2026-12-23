// ============================================
// CashHoverCard — Composite (Depth 2), internal to CashflowCompareCard.
// Tags: shows:tooltip, shows:money, does:hover, data:list, role:overlay
// Owns zero CSS files and zero inline style={}.
//
// What the hover card says about one day:
//
//   2026-06-14
//   ── Busy summer      $148,204
//        range $121,000 – $171,500
//   ╌╌ Baseline         $131,900
//   ·· Cash floor        $30,000
//
// The chart owns the card's surface and its place. No text wraps, so the card
// has one width for a day wherever the pointer is.
// ============================================
import { type Component, For, Show } from "solid-js";
import { fmtBalanceDollars } from "../CashflowScrubChart/helpers";
import { BaselineSpreadRow, Column, EndClusterRow, TightStack } from "../Layout";
import { Legend } from "../Legend";
import { isoDay } from "../ShortDateRange/formatShortDateRange";
import { CompactMonoValue, NoWrapSublabel } from "../Text";
import type { CentsRange } from "./comparedLines";
import type { HoverRow } from "./hoverRows";

export interface CashHoverCardProps {
  /** The hovered day. */
  day: Date;
  rows: readonly HoverRow[];
}

const rangeText = ({ low, high }: CentsRange): string =>
  `range ${fmtBalanceDollars(low)} – ${fmtBalanceDollars(high)}`;

export const CashHoverCard: Component<CashHoverCardProps> = (props) => (
  <TightStack>
    <NoWrapSublabel>{isoDay(props.day)}</NoWrapSublabel>
    <For each={props.rows}>
      {(row) => (
        <Column data-hover-row={row.id}>
          <BaselineSpreadRow>
            <Legend
              items={[
                {
                  label: row.name,
                  color: row.stroke.stroke,
                  line: { dash: row.stroke["stroke-dasharray"] },
                },
              ]}
            />
            <CompactMonoValue>
              {fmtBalanceDollars(row.balanceCents)}
            </CompactMonoValue>
          </BaselineSpreadRow>
          <Show when={row.rangeCents}>
            {(range) => (
              <EndClusterRow>
                <NoWrapSublabel>{rangeText(range())}</NoWrapSublabel>
              </EndClusterRow>
            )}
          </Show>
        </Column>
      )}
    </For>
  </TightStack>
);
