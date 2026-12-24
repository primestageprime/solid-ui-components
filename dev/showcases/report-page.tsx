// ReportPage — a report a person presents from top to bottom.
import type { Component } from "solid-js";
import { PageStatus } from "../../src/components/PageStatus";
import {
  AnswerText,
  Figure,
  QuestionSection,
  ReportChart,
  ReportHeader,
  ReportPage,
  ShortReportChart,
} from "../../src/components/ReportPage";
import { SectionTitle } from "../../src/components/Text";

export const ReportPageShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>
        ReportPage, ReportHeader, QuestionSection, Figure, ReportChart
      </SectionTitle>
      <div class="report-page-demo">
        <ReportPage>
          <ReportHeader
            title="Monthly report"
            subject="Cedar Studio"
            date="Tuesday, May 4, 2027"
            note="figures as of this date · horizon 12 months"
          />
          <QuestionSection
            n={1}
            of={2}
            ask="Where are we?"
            note="The last 90 days as they happened."
          >
            <AnswerText>
              We hold <Figure>$41,200</Figure> today, <Figure>+$3.1k</Figure> on
              a month ago.
            </AnswerText>
            <ReportChart>
              <PageStatus status={{ kind: "loading", what: "the chart" }} />
            </ReportChart>
          </QuestionSection>
          <QuestionSection
            n={2}
            of={2}
            ask="Where are we headed?"
            note="If nothing changes."
          >
            <AnswerText>
              Cash ends the year at <Figure>$58,900</Figure>.
            </AnswerText>
            <ShortReportChart>
              <PageStatus status={{ kind: "loading", what: "the forecast" }} />
            </ShortReportChart>
          </QuestionSection>
        </ReportPage>
      </div>
    </div>
  </div>
);
