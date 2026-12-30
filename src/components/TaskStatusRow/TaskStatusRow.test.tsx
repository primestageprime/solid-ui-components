import { describe, it, expect } from "vitest";
import { render } from "@solidjs/testing-library";
import { TaskStatusRow } from "./TaskStatusRow";
import type { TaskStatusRowTask } from "./taskRowModel";

const T = (h: number, m: number) => new Date(2026, 10, 30, h, m);
const NOW = T(11, 5);
const hhmm = (d: Date) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;

const task = (over: Partial<TaskStatusRowTask> = {}): TaskStatusRowTask => ({
  client: "acme",
  title: "Pick the staging store",
  who: "Agent",
  percent: 40,
  started: T(9, 53),
  updated: T(10, 1),
  ...over,
});

const mount = (t: TaskStatusRowTask) =>
  render(() => <TaskStatusRow task={t} now={NOW} formatTime={hhmm} />);

const kindWord = (c: HTMLElement) => c.querySelector(".sui-task-row__kind")?.textContent?.trim();
const since = (c: HTMLElement) => c.querySelector(".sui-task-row__since")?.textContent?.trim();

describe("TaskStatusRow", () => {
  it("doing: bright kind word, running line, percent and client tag", () => {
    const { container } = mount(task());
    const row = container.querySelector(".sui-task-row")!;
    expect(row.getAttribute("data-kind")).toBe("doing");
    expect(kindWord(container)).toBe("In progress");
    expect(since(container)).toBe("running 1h 12m");
    expect(container.querySelector(".sui-task-row__pct")?.textContent).toBe("40%");
    expect(container.querySelector(".sui-client-tag .sui-tag-pill")?.textContent).toBe("acme");
    expect(container.querySelector(".sui-task-row__who")?.textContent).toBe("Agent");
  });

  it("done: muted kind, took line", () => {
    const { container } = mount(task({ percent: 100, started: T(9, 30), updated: T(9, 57), who: "Sara" }));
    expect(container.querySelector(".sui-task-row")?.getAttribute("data-kind")).toBe("done");
    expect(kindWord(container)).toBe("Done");
    expect(since(container)).toBe("took 27m");
  });

  it("todo: Not started in both the word and the line", () => {
    const { container } = mount(task({ percent: 0, started: null, updated: null }));
    expect(container.querySelector(".sui-task-row")?.getAttribute("data-kind")).toBe("todo");
    expect(kindWord(container)).toBe("Not started");
    expect(since(container)).toBe("Not started");
  });

  it("a stated kind is the one source of truth: 90% with a start time but kind todo renders Not started, no running text", () => {
    const { container } = mount(task({ percent: 90, kind: "todo" }));
    expect(container.querySelector(".sui-task-row")?.getAttribute("data-kind")).toBe("todo");
    expect(kindWord(container)).toBe("Not started");
    expect(since(container)).toBe("Not started");
    expect(container.textContent).toContain("90%");
  });

  it("overdue: the word and the overdue amount, without relying on colour", () => {
    const { container } = mount(task({ flag: { kind: "overdue", due: T(10, 20) } }));
    expect(container.querySelector(".sui-task-row")?.getAttribute("data-kind")).toBe("overdue");
    expect(kindWord(container)).toBe("Overdue");
    expect(since(container)).toBe("45m overdue");
  });

  it("blocked: the reason is the duration line and cannot break the row", () => {
    const reason = "waiting on <b>Fabric</b> access at 10:30 AM";
    const { container } = mount(task({ flag: { kind: "blocked", reason } }));
    expect(container.querySelector(".sui-task-row")?.getAttribute("data-kind")).toBe("blocked");
    expect(kindWord(container)).toBe("Blocked");
    expect(since(container)).toBe(reason);
    expect(container.querySelector(".sui-task-row__since b")).toBeNull();
  });

  it("the progress bar carries the clamped percent", () => {
    const { container } = mount(task({ percent: 140 }));
    const bar = container.querySelector(".sui-task-row__bar")!;
    expect(bar.getAttribute("role")).toBe("progressbar");
    expect(bar.getAttribute("aria-valuenow")).toBe("100");
    expect(container.querySelector(".sui-task-row__pct")?.textContent).toBe("100%");
  });

  it("the duration line is a focusable tooltip trigger (a button), so the keyboard reaches the times", () => {
    const { container } = mount(task());
    const trigger = container.querySelector(".sui-task-row__since")!;
    expect(trigger.tagName).toBe("BUTTON");
    expect(trigger.classList.contains("sui-tooltip__trigger")).toBe(true);
    expect(trigger.textContent).toBe("running 1h 12m");
  });

  it("the kind icon is decorative; the word carries the state", () => {
    const { container } = mount(task());
    const icon = container.querySelector(".sui-task-row__kind .jtf-icon")!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
  });

  it("passes the consumer's slot map to the client tag", () => {
    const { container } = render(() => (
      <TaskStatusRow task={task({ client: "globex" })} slots={{ globex: 7 }} now={NOW} />
    ));
    expect(container.querySelector(".sui-client-tag")?.getAttribute("data-slot")).toBe("7");
  });
});

describe("TaskStatusRow colour opt-in (diddit #4675)", () => {
  const task = { client: "acme", title: "t", who: "Peter", percent: 40, started: new Date(0) };
  it("is monochrome by default: no data-sui-color on the row", () => {
    const { container } = render(() => <TaskStatusRow task={task} />);
    expect(container.querySelector(".sui-task-row")?.hasAttribute("data-sui-color")).toBe(false);
  });
  it("colored sets data-sui-color=on on the row root", () => {
    const { container } = render(() => <TaskStatusRow task={task} colored />);
    expect(container.querySelector(".sui-task-row")?.getAttribute("data-sui-color")).toBe("on");
  });
});
