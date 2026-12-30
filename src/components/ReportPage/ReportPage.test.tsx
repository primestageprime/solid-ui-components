import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { onMount } from "../../internal/solid-compat";
import { describe, expect, it, vi } from "vitest";
import {
  AnswerText,
  Figure,
  QuestionSection,
  ReportChart,
  ReportHeader,
  ReportPage,
  ShortReportChart,
} from "./index";

describe("ReportPage", () => {
  it("reads in order: the header, then each question with its answer", () => {
    const { container } = render(() => (
      <ReportPage>
        <ReportHeader
          title="Report"
          subject="Cedar"
          date="May 4"
          note="as of this date"
        />
        <QuestionSection n={2} of={3} ask="Where are we?" note="Ninety days.">
          <AnswerText>
            We hold <Figure>$5</Figure> today.
          </AnswerText>
        </QuestionSection>
      </ReportPage>
    ));
    expect(container.textContent).toBe(
      "ReportCedarMay 4as of this date2 of 3Where are we?Ninety days.We hold $5 today.",
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Report",
    );
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Where are we?",
    );
  });

  it("keeps the chart while its room grows for a strip", () => {
    const mounted = vi.fn();
    const Chart = () => {
      onMount(mounted);
      return <p>chart</p>;
    };
    const [strip, setStrip] = createSignal(false);
    const { container } = render(() => (
      <>
        <ReportChart strip={strip()}>
          <Chart />
        </ReportChart>
        <ShortReportChart>short</ShortReportChart>
      </>
    ));
    setStrip(true);
    expect(mounted).toHaveBeenCalledTimes(1);
    expect(container.textContent).toBe("chartshort");
  });

  it("gives the short room back while its chart is folded, and keeps the chart", () => {
    const mounted = vi.fn();
    const Chart = () => {
      onMount(mounted);
      return <p>chart</p>;
    };
    const [folded, setFolded] = createSignal(false);
    const { container } = render(() => (
      <ShortReportChart folded={folded()}>
        <Chart />
      </ShortReportChart>
    ));
    const height = () => container.querySelector<HTMLElement>(".box")?.style.height;
    expect(height()).toBe("320px");
    setFolded(true);
    expect(height()).toBe("auto");
    setFolded(false);
    expect(height()).toBe("320px");
    expect(mounted).toHaveBeenCalledTimes(1);
  });
});
