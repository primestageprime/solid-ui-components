import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { afterEach, expect, it, vi } from "vitest";
import { AskLine, BenchColumn, ProjectionBench } from "./index";

afterEach(cleanup);

it("puts the open group between the groups and the payments", () => {
  const { container } = render(() => (
    <ProjectionBench groups="groups " payments=" payments">
      <BenchColumn>open</BenchColumn>
    </ProjectionBench>
  ));
  expect(container.textContent).toBe("groups open payments");
});

it("asks, and does only what is pressed", () => {
  const act = vi.fn();
  const cancel = vi.fn();
  const { getByRole } = render(() => (
    <AskLine ask="Delete Rent?" action="Delete" onAct={act} onCancel={cancel} />
  ));
  fireEvent.click(getByRole("button", { name: "Cancel" }));
  expect([act.mock.calls.length, cancel.mock.calls.length]).toEqual([0, 1]);
  fireEvent.click(getByRole("button", { name: "Delete" }));
  expect(act).toHaveBeenCalledTimes(1);
});
