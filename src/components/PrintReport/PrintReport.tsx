// ============================================
// PrintReport — Composite (Depth 2)
// Tags: shows:header, shows:chart, shows:table, does:scroll, does:layout, data:table, role:page
// Composes Button, Layout, Navigation, PaperSheet and Text. Zero CSS.
//
// A saved record to read on the screen and to print: a way back and one action,
// the title, then the figures, a chart in a box of a stated height, tables and
// a closing note. It scrolls in the room it is given.
//
// Printing the window prints the report and nothing else: no bar, no message,
// ink on white, all its pages, and no break in a row, the figures or the chart.
// The page needs no print rule of its own.
//
// For a page that answers questions one by one use ReportPage.
// ============================================
import { type Component, Show, children } from "solid-js";
import type { JSX } from "@solidjs/web";
import { SmallPrimaryButton } from "../Button";
import {
  LooseWrapRow,
  ScrollFillColumn,
  SpacedStack,
  SpreadRow,
  TightStack,
  createBox,
} from "../Layout";
import { StandaloneLink } from "../Navigation";
import { PaperBar, PaperSheet, PaperWhole } from "../PaperSheet";
import { TextBody, TextLabel, TextSublabel, TextTitle } from "../Text";

const ChartRoom = createBox({ style: { height: "340px" } });

const ChartInRoom: Component<{ children?: JSX.Element }> = (props) => {
  // Resolved once: each read of a JSX prop builds it again.
  const chart = children(() => props.children);
  return (
    <Show when={chart()}>
      <PaperWhole>
        <ChartRoom>{chart()}</ChartRoom>
      </PaperWhole>
    </Show>
  );
};

export interface PrintReportProps {
  back: { readonly label: string; readonly href: string };
  action: {
    readonly label: string;
    readonly onAct: () => void;
    readonly disabled?: boolean;
  };
  title?: string;
  /** When and from what the record was made. */
  source?: string;
  /** Why there are no figures: still loading, or no such report. It stands in
   *  for everything under the title. */
  status?: string;
  /** MetricCards. */
  figures?: JSX.Element;
  /** The days that the figures cover. */
  span?: string;
  /** A chart that fills its box. Without one there is no box. */
  chart?: JSX.Element;
  /** PrintReportTables. */
  children?: JSX.Element;
  /** The last line. */
  note?: string;
}

export const PrintReport: Component<PrintReportProps> = (props) => (
  <ScrollFillColumn>
    <PaperSheet>
      <SpacedStack>
        <PaperBar>
          <SpreadRow>
            {/* The link pins itself to the start of the cross axis. In a stack
                that is the left, so the row can center it on the button. */}
            <TightStack>
              <StandaloneLink href={props.back.href}>
                {props.back.label}
              </StandaloneLink>
            </TightStack>
            <SmallPrimaryButton
              onClick={() => props.action.onAct()}
              disabled={props.action.disabled}
            >
              {props.action.label}
            </SmallPrimaryButton>
          </SpreadRow>
        </PaperBar>
        <Show when={props.title}>
          <TightStack>
            <TextTitle>{props.title}</TextTitle>
            <TextSublabel>{props.source}</TextSublabel>
          </TightStack>
        </Show>
        <Show
          when={!props.status}
          fallback={<TextBody>{props.status}</TextBody>}
        >
          <PaperWhole>
            <LooseWrapRow>{props.figures}</LooseWrapRow>
          </PaperWhole>
          <TextSublabel>{props.span}</TextSublabel>
          <ChartInRoom>{props.chart}</ChartInRoom>
          {props.children}
          <TextSublabel>{props.note}</TextSublabel>
        </Show>
      </SpacedStack>
    </PaperSheet>
  </ScrollFillColumn>
);

export interface PrintReportTableProps {
  title: string;
  /** A BaseTable. */
  children: JSX.Element;
}

/** One table of the report, under its title. */
export const PrintReportTable: Component<PrintReportTableProps> = (props) => (
  <SpacedStack>
    <TextLabel>{props.title}</TextLabel>
    {props.children}
  </SpacedStack>
);
