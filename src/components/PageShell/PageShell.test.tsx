import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { AppTopBar, PageShell } from "./index";
import { TimeChartStack } from "../TimeChartStack";

describe("PageShell", () => {
  it("draws the top bar, the controls bar only when given, and the body", () => {
    const { getByText, queryByLabelText, unmount } = render(() => (
      <PageShell topBar={<AppTopBar title="T" actions="A" />}>
        {"Body"}
      </PageShell>
    ));
    expect(getByText("T")).toBeTruthy();
    expect(getByText("Body")).toBeTruthy();
    expect(queryByLabelText("Page controls")).toBeNull();
    unmount();
    const withControls = render(() => (
      <PageShell
        topBar={<AppTopBar title="T" />}
        controls={{ start: "Start", end: "End" }}
      >
        {"Body"}
      </PageShell>
    ));
    expect(withControls.getByLabelText("Page controls").textContent).toBe(
      "StartEnd",
    );
  });
});

describe("TimeChartStack", () => {
  it("hands every chart the same plot lock", () => {
    const seen: unknown[] = [];
    render(() => (
      <TimeChartStack
        charts={[1, 2, 3].map((n) => ({
          id: `c${n}`,
          title: `Chart ${n}`,
          body: (lock) => {
            seen.push(lock);
            return <p>{`body ${n}`}</p>;
          },
        }))}
      />
    ));
    expect(seen).toHaveLength(3);
    expect(new Set(seen).size).toBe(1);
  });
});
