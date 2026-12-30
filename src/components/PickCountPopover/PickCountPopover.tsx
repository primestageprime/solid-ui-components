// ============================================
// PickCountPopover — Atomic (Depth 1)
// Tags: shows:count, does:click, does:pick, does:dismiss, role:overlay
// Owns PickCountPopover.css; imports Kobalte Popover, `CountInput100`, two
// Button variants and `Icon`.
//
// A small icon button that opens "Split out [− 1 +] of 4" with Cancel and a
// confirm: pick how many of a whole to take, from 1 to one fewer than the
// whole (all of them is no pick at all). The payroll role-card mockup's Split
// (2026-11-30), worded by the caller so it is not about splitting:
//   <PickCountPopover
//     icon="split" label="Split Standard" title="Split some heads off"
//     total={4} words={{ lead: "Split out", of: "of", confirm: "Split" }}
//     onPick={(n) => split(n)}
//   />
// It opens on click or Enter only, closes on Escape, an outside click, Cancel
// or the confirm, and returns focus to the button.
// ============================================
import { Popover as KobaltePopover } from "@kobalte/core/popover";
import { attrValue } from "../../internal/solid-compat";
import type { Component } from "solid-js";
import { createSignal } from "../../internal/solid-compat";
import { SmallGhostButton, SmallPrimaryButton } from "../Button";
import { CountInput100 } from "../CurrencyInput";
import { Icon, type IconName } from "../Icon";
import { EndClusterRow, IconClusterRow } from "../Layout";
import "./PickCountPopover.css";

/** The words around the count. */
export interface PickCountWords {
  /** Before the count: "Split out". */
  readonly lead: string;
  /** Between the count and the whole: "of". */
  readonly of: string;
  /** The confirm button: "Split". */
  readonly confirm: string;
  /** The cancel button. Default "Cancel". */
  readonly cancel?: string;
}

export interface PickCountPopoverProps {
  /** The button's glyph. */
  icon: IconName;
  /** The button's accessible name: "Split Standard". */
  label: string;
  /** The button's hover title. */
  title?: string;
  /** The whole. The pick runs from 1 to `total - 1`. */
  total: number;
  words: PickCountWords;
  /** The confirmed pick. */
  onPick: (count: number) => void;
}

/** The pick, kept between 1 and one fewer than the whole. */
export const clampPick = (total: number, count: number): number =>
  Math.min(Math.max(1, Math.round(count)), Math.max(1, total - 1));

export const PickCountPopover: Component<PickCountPopoverProps> = (props) => {
  const [open, setOpen] = createSignal(false);
  const [count, setCount] = createSignal(1);
  const openChange = (next: boolean): void => {
    if (next) setCount(1);
    setOpen(next);
  };
  const confirm = (): void => {
    const n = clampPick(props.total, count());
    setOpen(false);
    props.onPick(n);
  };
  return (
    <KobaltePopover open={open()} onOpenChange={openChange} placement="bottom" gutter={4}>
      <KobaltePopover.Trigger class="sui-pick-count__trigger" aria-label={attrValue(props.label)} title={props.title}>
        <Icon name={props.icon} size="sm" />
      </KobaltePopover.Trigger>
      <KobaltePopover.Portal>
        <KobaltePopover.Content class="sui-pick-count__content" aria-label={attrValue(props.label)}>
          <IconClusterRow>
            <span>{props.words.lead}</span>
            <CountInput100
              name="pick-count"
              aria-label={`${props.words.lead} how many`}
              size="sm"
              value={count}
              min={1}
              max={Math.max(1, props.total - 1)}
              onChange={(n: number | undefined) => {
                if (n !== undefined && Number.isFinite(n)) setCount(clampPick(props.total, n));
              }}
            />
            <span>
              {props.words.of} {props.total}
            </span>
          </IconClusterRow>
          <EndClusterRow>
            <SmallGhostButton onClick={() => setOpen(false)}>{props.words.cancel ?? "Cancel"}</SmallGhostButton>
            <SmallPrimaryButton onClick={confirm}>{props.words.confirm}</SmallPrimaryButton>
          </EndClusterRow>
        </KobaltePopover.Content>
      </KobaltePopover.Portal>
    </KobaltePopover>
  );
};
