// ============================================
// QuestionSection — Composite (Depth 2)
// Tags: shows:text, shows:header, does:layout, data:text, role:section
// Composes Row, Stack and Text variants. Zero CSS.
//
// One section of a report that answers a question: its number, the question and
// a note at the start, the answer beside them. On a narrow page the answer goes
// under the question.
//
// The answer starts with an `AnswerText`: one sentence, with each figure in a
// `Figure`. A chart, a `ShareBarList` or `ScenarioOutcomeRow`s follow it.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { createRow, createStack } from "../Layout";
import { TextBody, createText } from "../Text";

const SectionRow = createRow({
  align: "start",
  wrap: true,
  style: {
    gap: "12px 32px",
    "border-top": "1px solid var(--sui-border)",
    "padding-top": "20px",
  },
});
const QuestionColumn = createStack({
  gap: "xs",
  style: { flex: "0 0 220px", "min-width": "0" },
});
const AnswerColumn = createStack({
  gap: "md",
  style: { flex: "1 1 360px", "min-width": "0" },
});
const PlaceText = createText({
  variant: "sublabel",
  style: { "letter-spacing": "0.08em", "text-transform": "uppercase" },
});
const AskText = createText({
  variant: "title",
  as: "h2",
  style: { margin: "0", "line-height": "1.2" },
});

export interface QuestionSectionProps {
  /** The question's place, from 1. */
  n: number;
  /** How many questions the report asks. */
  of: number;
  ask: string;
  /** What the answer looks at, in a line or two. */
  note: string;
  children: JSX.Element;
}

/**
 * @example
 *   <QuestionSection n={1} of={4} ask="Where are we?" note="The last 90 days.">
 *     <AnswerText>We hold <Figure>$41,200</Figure> today.</AnswerText>
 *   </QuestionSection>
 */
export const QuestionSection: Component<QuestionSectionProps> = (props) => (
  <SectionRow>
    <QuestionColumn>
      <PlaceText>
        {props.n} of {props.of}
      </PlaceText>
      <AskText>{props.ask}</AskText>
      <TextBody>{props.note}</TextBody>
    </QuestionColumn>
    <AnswerColumn>{props.children}</AnswerColumn>
  </SectionRow>
);

/** The sentence that answers a question, larger than the text round it. */
export const AnswerText = createText({
  variant: "body",
  style: { margin: "0", "font-size": "16px", "line-height": "1.5" },
});

const FigureText = createText({
  variant: "body",
  style: {
    "font-size": "inherit",
    "font-variant-numeric": "tabular-nums",
    "font-weight": "600",
    color: "var(--sui-text-primary)",
  },
});

/** A figure inside a sentence: a touch heavier, with digits of one width. */
export const Figure: Component<{ children: JSX.Element }> = (props) => (
  <FigureText>{props.children}</FigureText>
);
