// ============================================
// Text Curried Variants — change marks (Depth 1, zero CSS). The payroll
// change marks (owner, 2026-12-03): every mark says what changed AT the change
// date in view. Split out of `variants.ts` (over 500 lines).
//
// Each badge is a filled pill in the change colour (`--sui-change`), 14px
// tall, centred on the edge it marks. Each one is placed by its own variant,
// so a `Tooltip` can take it as its trigger (`triggerAs`) and the hover text
// anchors to the badge itself. Every look is in the inline style, because the
// tooltip trigger sets its own class.
// ============================================
import {
  HEAD_MARK_INSET,
  MARK_HEIGHT,
  STRIP_CARD_INSET,
  STRIP_COUNT_ROW,
} from "../MutationSliders/stripRows";
import { createText } from "./Text";

const MARK = {
  position: "absolute",
  "z-index": "5",
  height: `${MARK_HEIGHT}px`,
  "min-width": `${MARK_HEIGHT}px`,
  "box-sizing": "border-box",
  "border-radius": `${MARK_HEIGHT / 2}px`,
  background: "var(--sui-change)",
  color: "var(--sui-on-change)",
  "font-family": "var(--sui-font-mono)",
  "font-size": "10px",
  "font-weight": "700",
  "line-height": `${MARK_HEIGHT}px`,
  "text-align": "center",
  "white-space": "nowrap",
  "pointer-events": "auto",
  cursor: "default",
} as const;

/**
 * The "+" of a role, promotion or group that is new at the change date,
 * centred on the card's top border. Put it in a dial column of a strip card
 * (`FillDialStack`): the column starts `STRIP_CARD_INSET` below the card's
 * outer edge.
 */
export const ChangeTabText = createText({
  as: "span",
  style: {
    ...MARK,
    "z-index": "4",
    top: `${-(STRIP_CARD_INSET + MARK_HEIGHT / 2)}px`,
    left: "50%",
    transform: "translateX(-50%)",
    padding: "0 6px",
  },
});

/** Where a head-count badge's right edge sits: `HEAD_MARK_INSET` right of
 *  the count field's left corner. The badge sits INSIDE the field's box
 *  (`StripCountFieldBox`), so it moves left with the field as it grows. */
const HEAD_MARK_RIGHT = `calc(100% - ${HEAD_MARK_INSET}px)`;

/**
 * A head-count INCREASE ("+", "+3"), on the count field's top-left corner.
 * Its right edge is pinned 7px right of that corner, so it grows to the left
 * as it gains characters. Put it in the count field's box (`StripCountFieldBox`).
 */
export const HeadsGainTabText = createText({
  as: "span",
  style: {
    ...MARK,
    top: `${-MARK_HEIGHT / 2}px`,
    right: HEAD_MARK_RIGHT,
    padding: "0 4px",
  },
});

/** A head-count DECREASE ("−", "−3"): the same, on the bottom-left corner. */
export const HeadsLossTabText = createText({
  as: "span",
  style: {
    ...MARK,
    top: `${STRIP_COUNT_ROW - MARK_HEIGHT / 2}px`,
    right: HEAD_MARK_RIGHT,
    padding: "0 4px",
  },
});

/**
 * A removed name's strike-through, drawn per line of the name so it runs 3px
 * past each end of every line: 1px thin, in the muted colour, at 9px down a
 * 16px line. Put it INSIDE the name's label, around the text.
 */
export const StruckNameText = createText({
  as: "span",
  style: {
    padding: "0 3px",
    margin: "0 -3px",
    "-webkit-box-decoration-break": "clone",
    "box-decoration-break": "clone",
    background:
      "linear-gradient(transparent 9px, var(--sui-text-muted) 9px, var(--sui-text-muted) 10px, transparent 10px)",
  },
});
