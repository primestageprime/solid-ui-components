import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { afterEach, expect, it, vi } from "vitest";
import { PrintReport, PrintReportTable } from "./index";

afterEach(cleanup);
const page = (status?: string, onAct = () => {}) =>
  render(() => (
    <PrintReport
      back={{ label: "Back", href: "/back" }}
      action={{ label: "Print", onAct, disabled: status !== undefined }}
      title="March"
      source="saved"
      status={status}
      figures="figures"
      span="90 days"
      chart={<b>chart</b>}
      note="frozen"
    >
      <PrintReportTable title="Accounts">table</PrintReportTable>
    </PrintReport>
  ));

it("shows the record from its title to its note", () => {
  const { container } = page();
  expect(container.textContent).toBe(
    "BackPrintMarchsavedfigures90 dayschartAccountstablefrozen",
  );
});

it("shows the status in place of the figures, and holds the action", () => {
  const { container, getByRole } = page("Loading");
  expect(container.textContent).toBe("BackPrintMarchsavedLoading");
  expect((getByRole("button") as HTMLButtonElement).disabled).toBe(true);
});

it("goes back by a link and acts by the button", () => {
  const act = vi.fn();
  const { getByRole } = page(undefined, act);
  expect(getByRole("link").getAttribute("href")).toBe("/back");
  fireEvent.click(getByRole("button"));
  expect(act).toHaveBeenCalledTimes(1);
});

it("gives the chart a box of a stated height that no page break cuts", () => {
  const room = page().getByText("chart").parentElement!;
  expect(room.style.height).toBe("340px");
  expect(room.closest(".sui-paper-sheet__whole")).not.toBeNull();
});

it("draws no box without a chart", () => {
  const { container } = render(() => (
    <PrintReport
      back={{ label: "Back", href: "/" }}
      action={{ label: "Print", onAct: () => {} }}
      chart={null}
    />
  ));
  expect(container.querySelector("[style*='340px']")).toBeNull();
});
