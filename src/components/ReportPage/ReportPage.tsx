// ============================================
// ReportPage — Composite (Depth 2)
// Tags: shows:text, shows:header, does:layout, does:scroll, data:text, role:shell
// Composes Box, Stack, Row and Text variants. Zero CSS.
//
// A page a person presents from top to bottom: a header, then its sections at
// one even distance, in a column that stops at a width that reads well. It fills
// the region it is given and scrolls there.
//
// Its content is a `ReportHeader`, then `QuestionSection`s. A `ReportChart` holds
// the room for a chart that fills its box.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  Column,
  TightStack,
  createBox,
  createRow,
  createStack,
} from "../Layout";
import { TextBody, TextLabel, TextSublabel, createText } from "../Text";

const Room = createBox({
  style: { height: "100%", "min-height": "0", "overflow-y": "auto" },
});
const Sheet = createStack({
  style: {
    gap: "32px",
    "max-width": "1100px",
    margin: "0 auto",
    padding: "8px 16px 48px",
    "box-sizing": "border-box",
  },
});

export interface ReportPageProps {
  children: JSX.Element;
}

/**
 * @example
 *   <ReportPage>
 *     <ReportHeader title="Monthly report" subject="Cedar Studio" date="May 4, 2027" note="figures as of this date" />
 *     <QuestionSection n={1} of={2} ask="Where are we?" note="The last 90 days.">…</QuestionSection>
 *   </ReportPage>
 */
export const ReportPage: Component<ReportPageProps> = (props) => (
  <Room>
    <Sheet>{props.children}</Sheet>
  </Room>
);

const HeaderRow = createRow({
  align: "end",
  justify: "between",
  wrap: true,
  style: { gap: "20px" },
});
const EndColumn = createBox({ style: { "text-align": "right" } });
const Title = createText({
  variant: "title",
  as: "h1",
  style: { margin: "0", "font-size": "28px" },
});

export interface ReportHeaderProps {
  title: string;
  /** Who or what the report is about: a company's name. */
  subject: string;
  /** The day of the report, in words. */
  date: string;
  /** What the date means for the figures, in small text under it. */
  note: string;
}

/** The report's name and subject at the start, its date and a note at the end. */
export const ReportHeader: Component<ReportHeaderProps> = (props) => (
  <HeaderRow>
    <TightStack>
      <Title>{props.title}</Title>
      <TextBody>{props.subject}</TextBody>
    </TightStack>
    <EndColumn>
      <Column>
        <TextLabel>{props.date}</TextLabel>
        <TextSublabel>{props.note}</TextSublabel>
      </Column>
    </EndColumn>
  </HeaderRow>
);
