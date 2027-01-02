// ============================================
// DescribedChoiceCard — Composite (Depth 2)
// Tags: shows:card, shows:text, does:pick, data:scalar, role:row
// Composes Surface, Layout and Text. Zero CSS.
//
// One of a few kinds of thing to make: its name, what it is, and what it will
// ask for. A press picks it. Cards in a `DescribedChoiceFlow` are all 16rem
// wide and wrap; a long description is cut after four lines.
//
// For things to put in and take out use ChoiceStacks.
// ============================================
import type { Component } from "solid-js";
import { LooseWrapRow, createStack } from "../Layout";
import { createSurface } from "../Surface";
import { TextLabel, createText } from "../Text";

const PickSurface = createSurface({
  padding: "sm",
  radius: "sm",
  interactive: true,
  bg: "var(--sui-item-bg, rgba(var(--sui-accent-rgb), 0.02))",
  borderColor: "var(--sui-item-line, rgba(var(--sui-accent-rgb), 0.3))",
  style: { width: "16rem", "box-sizing": "border-box" },
});
const CardStack = createStack({
  gap: "sm",
  style: { "min-height": "9.6rem", padding: "8px" },
});
const DescriptionText = createText({
  variant: "sublabel",
  style: {
    display: "-webkit-box",
    "-webkit-line-clamp": "4",
    "-webkit-box-orient": "vertical",
    overflow: "hidden",
  },
});
const AsksText = createText({
  variant: "sublabel",
  as: "div",
  style: { "margin-top": "auto" },
});

/** Cards side by side that wrap. */
export const DescribedChoiceFlow = LooseWrapRow;

export interface DescribedChoiceCardProps {
  name: string;
  description: string;
  /** What it will ask for, at the foot ("Amount", "Day of month"). */
  asks: readonly string[];
  onPick: () => void;
}

export const DescribedChoiceCard: Component<DescribedChoiceCardProps> = (
  props,
) => (
  <PickSurface onClick={() => props.onPick()}>
    <CardStack>
      <TextLabel>{props.name}</TextLabel>
      <DescriptionText title={props.description}>
        {props.description}
      </DescriptionText>
      <AsksText>{props.asks.join(" · ")}</AsksText>
    </CardStack>
  </PickSurface>
);
