// @vitest-environment node
import { describe, it, expect } from "vitest";
import {
  TASK_KINDS,
  type TaskKind,
  type TaskStatusRowTask,
  derivedTaskKind,
  durationLine,
  formatTaskDuration,
  taskKindLabel,
  taskKind,
  timesTooltip,
} from "./taskRowModel";

// Algebra Driven Design: laws first, the implementation is whatever satisfies them.
//
// taskKind : (task) -> TaskKind
//   totality    every task lands in TASK_KINDS
//   precedence  blocked flag > overdue flag > percent >= 100 (done) > percent > 0 (doing) > todo
//   stated      an explicit task.kind wins over all of the above; absent, taskKind === derivedTaskKind
//   determinism taskKind(t) === taskKind(t)
// formatTaskDuration : ms -> string
//   totality    any number (negative, NaN, huge) gives a string
//   clamp       negative and NaN read as "<1m"
//   monotone    a <= b  =>  minutes(a) <= minutes(b)
//   units       "<1m" | "Nm" | "Nh Nm" (minutes dropped when 0 at >= 1h)
// durationLine : (task, now) -> string
//   overdue only when the flag says overdue; blocked reason is text, never parsed as a time
// timesTooltip : (task, formatTime) -> string
//   formatTime is the only clock formatter; "Not started" when started is null

const T = (h: number, m: number) => new Date(2026, 10, 30, h, m);
const NOW = T(11, 5);
const MIN = 60_000;

const base = (over: Partial<TaskStatusRowTask> = {}): TaskStatusRowTask => ({
  client: "acme",
  title: "Pick the staging store",
  who: "Agent",
  percent: 40,
  started: T(9, 30),
  updated: T(10, 1),
  ...over,
});

const hhmm = (d: Date) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;

describe("taskKind laws", () => {
  const sample: TaskStatusRowTask[] = [
    base(),
    base({ percent: 0 }),
    base({ percent: 100 }),
    base({ percent: 150 }),
    base({ percent: -5 }),
    base({ percent: Number.NaN }),
    base({ flag: { kind: "overdue", due: T(10, 21) } }),
    base({ flag: { kind: "blocked", reason: "waiting on Fabric access" } }),
    base({ percent: 100, flag: { kind: "blocked", reason: "" } }),
    base({ started: null, updated: null }),
  ];

  it("totality: every task lands in TASK_KINDS", () => {
    for (const t of sample) expect(TASK_KINDS).toContain(taskKind(t));
  });

  it("determinism", () => {
    for (const t of sample) expect(taskKind(t)).toBe(taskKind(t));
  });

  it("precedence: blocked beats overdue beats done beats doing beats todo", () => {
    expect(taskKind(base({ percent: 100, flag: { kind: "blocked", reason: "x" } }))).toBe("blocked");
    expect(taskKind(base({ percent: 100, flag: { kind: "overdue", due: T(10, 0) } }))).toBe("overdue");
    expect(taskKind(base({ percent: 100 }))).toBe("done");
    expect(taskKind(base({ percent: 120 }))).toBe("done");
    expect(taskKind(base({ percent: 1 }))).toBe("doing");
    expect(taskKind(base({ percent: 0 }))).toBe("todo");
    expect(taskKind(base({ percent: -5 }))).toBe("todo");
    expect(taskKind(base({ percent: Number.NaN }))).toBe("todo");
  });

  it("taskKindLabel is a word for every kind, never empty", () => {
    const seen = new Set<string>();
    for (const k of TASK_KINDS) {
      const label = taskKindLabel(k as TaskKind);
      expect(label.length).toBeGreaterThan(0);
      seen.add(label);
    }
    expect(seen.size).toBe(TASK_KINDS.length);
  });
});

describe("explicit kind (the consumer's state word is the one source of truth)", () => {
  it("wins over percent and flag for every kind", () => {
    for (const k of TASK_KINDS) {
      expect(taskKind(base({ percent: 90, kind: k }))).toBe(k);
      expect(taskKind(base({ percent: 100, kind: k }))).toBe(k);
      expect(taskKind(base({ percent: 0, started: null, kind: k }))).toBe(k);
      expect(taskKind(base({ percent: 100, flag: { kind: "blocked", reason: "x" }, kind: k }))).toBe(k);
      expect(taskKind(base({ flag: { kind: "overdue", due: T(10, 0) }, kind: k }))).toBe(k);
    }
  });

  it("absent kind is exactly the derivation", () => {
    for (const t of [base(), base({ percent: 0 }), base({ percent: 100 }), base({ flag: { kind: "blocked", reason: "x" } })]) {
      expect(taskKind(t)).toBe(derivedTaskKind(t));
      expect(taskKind({ ...t, kind: undefined })).toBe(derivedTaskKind(t));
    }
  });

  it("topic 4491's shape: 90% with nothing in flight, stated todo, reads Not started with no running text", () => {
    const t = base({ percent: 90, started: T(9, 30), updated: T(10, 1), kind: "todo" });
    expect(taskKind(t)).toBe("todo");
    expect(taskKindLabel(taskKind(t))).toBe("Not started");
    expect(durationLine(t, NOW)).toBe("Not started");
    expect(durationLine(t, NOW)).not.toMatch(/running/);
    // Without the stated kind the same data read as doing.
    expect(derivedTaskKind(t)).toBe("doing");
  });

  it("stated done takes 'took', stated doing takes 'running', whatever the percent", () => {
    expect(durationLine(base({ percent: 40, kind: "done", started: T(9, 30), updated: T(9, 57) }), NOW)).toBe("took 27m");
    expect(durationLine(base({ percent: 100, kind: "doing", started: T(9, 53) }), NOW)).toBe("running 1h 12m");
    expect(timesTooltip(base({ percent: 40, kind: "done" }), hhmm)).toBe("Started 9:30 · finished 10:01");
  });

  it("a stated blocked or overdue kind without the matching flag falls back to the word, never a time", () => {
    expect(durationLine(base({ kind: "blocked" }), NOW)).toBe("Blocked");
    expect(durationLine(base({ kind: "overdue" }), NOW)).toBe("Overdue");
  });
});

describe("formatTaskDuration laws", () => {
  it("totality and clamp", () => {
    expect(formatTaskDuration(-5 * MIN)).toBe("<1m");
    expect(formatTaskDuration(Number.NaN)).toBe("<1m");
    expect(formatTaskDuration(0)).toBe("<1m");
    expect(formatTaskDuration(59_999)).toBe("<1m");
    expect(typeof formatTaskDuration(Number.MAX_SAFE_INTEGER)).toBe("string");
  });

  it("units: minutes under an hour, hours and minutes above", () => {
    expect(formatTaskDuration(1 * MIN)).toBe("1m");
    expect(formatTaskDuration(27 * MIN)).toBe("27m");
    expect(formatTaskDuration(59 * MIN + 59_000)).toBe("59m");
    expect(formatTaskDuration(60 * MIN)).toBe("1h");
    expect(formatTaskDuration(72 * MIN)).toBe("1h 12m");
    expect(formatTaskDuration(26 * 60 * MIN + 3 * MIN)).toBe("26h 3m");
  });

  it("monotone: more time never reads as less", () => {
    const toMinutes = (s: string) => {
      if (s === "<1m") return 0;
      const h = /(\d+)h/.exec(s)?.[1] ?? "0";
      const m = /(\d+)m/.exec(s)?.[1] ?? "0";
      return Number(h) * 60 + Number(m);
    };
    let prev = -1;
    for (let ms = 0; ms <= 5 * 60 * MIN; ms += 7 * MIN + 13_000) {
      const cur = toMinutes(formatTaskDuration(ms));
      expect(cur).toBeGreaterThanOrEqual(prev);
      prev = cur;
    }
  });
});

describe("durationLine", () => {
  it("doing: running since start", () => {
    expect(durationLine(base({ started: T(9, 53) }), NOW)).toBe("running 1h 12m");
  });

  it("done: took start to updated", () => {
    expect(durationLine(base({ percent: 100, started: T(9, 30), updated: T(9, 57) }), NOW)).toBe("took 27m");
  });

  it("done without an updated time falls back to now", () => {
    expect(durationLine(base({ percent: 100, started: T(10, 5), updated: null }), NOW)).toBe("took 1h");
  });

  it("todo or a null start: Not started", () => {
    expect(durationLine(base({ percent: 0 }), NOW)).toBe("Not started");
    expect(durationLine(base({ started: null }), NOW)).toBe("Not started");
  });

  it("overdue: the overdue amount against the due time, only when flagged", () => {
    expect(durationLine(base({ flag: { kind: "overdue", due: T(10, 20) } }), NOW)).toBe("45m overdue");
    expect(durationLine(base({ flag: { kind: "overdue", due: T(11, 30) } }), NOW)).toBe("<1m overdue");
    expect(durationLine(base(), NOW)).not.toMatch(/overdue/);
  });

  it("blocked: the reason verbatim, never a time", () => {
    expect(durationLine(base({ flag: { kind: "blocked", reason: "waiting on 10:30 AM call" } }), NOW)).toBe(
      "waiting on 10:30 AM call",
    );
    expect(durationLine(base({ flag: { kind: "blocked", reason: "" } }), NOW)).toBe("Blocked");
    expect(durationLine(base({ started: null, flag: { kind: "blocked", reason: "needs access" } }), NOW)).toBe(
      "needs access",
    );
  });
});

describe("timesTooltip", () => {
  it("started and updated through the given clock formatter", () => {
    expect(timesTooltip(base(), hhmm)).toBe("Started 9:30 · updated 10:01");
  });

  it("started only", () => {
    expect(timesTooltip(base({ updated: null }), hhmm)).toBe("Started 9:30");
  });

  it("done says finished, overdue adds due", () => {
    expect(timesTooltip(base({ percent: 100 }), hhmm)).toBe("Started 9:30 · finished 10:01");
    expect(timesTooltip(base({ flag: { kind: "overdue", due: T(10, 21) } }), hhmm)).toBe(
      "Started 9:30 · updated 10:01 · due 10:21",
    );
  });

  it("not started", () => {
    expect(timesTooltip(base({ started: null, updated: null }), hhmm)).toBe("Not started");
  });
});
