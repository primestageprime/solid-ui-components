// ============================================
// HeadedStep — Composite (Depth 2)
// Tags: shows:header, shows:text, does:scroll, does:layout, data:list, role:section
// Composes Layout and Text. Zero CSS.
//
// One step that scrolls as a whole: a title with a count at the end, then its
// parts at one even distance. CheckQuestions and ApproveRow are two such parts.
//
// For a step that is one table and fills its height use StepTables.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { ScrollFillColumn, SpacedStack, SpreadRow } from "../Layout";
import { SectionTitle, TextLabel } from "../Text";

export interface HeadedStepProps {
  title: string;
  /** How many there are, in words. */
  count: string;
  children: JSX.Element;
}

export const HeadedStep: Component<HeadedStepProps> = (props) => (
  <ScrollFillColumn>
    <SpacedStack>
      <SpreadRow>
        <SectionTitle>{props.title}</SectionTitle>
        <TextLabel>{props.count}</TextLabel>
      </SpreadRow>
      {props.children}
    </SpacedStack>
  </ScrollFillColumn>
);
