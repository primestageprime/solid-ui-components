import { describe, expect, it } from "vitest";
import {
  CONFIRM_EVENTS,
  CONFIRM_STATES,
  type ConfirmEvent,
  type ConfirmState,
  confirmStep,
} from "./confirm";

/** Run a sequence of events from a state; returns the final state. */
const run = (start: ConfirmState, events: ConfirmEvent[]) =>
  events.reduce((s, e) => confirmStep(s, e).state, start);

describe("confirmStep — laws", () => {
  it("is total and deterministic: every (state, event) has exactly one result", () => {
    for (const s of CONFIRM_STATES)
      for (const e of CONFIRM_EVENTS) {
        const a = confirmStep(s, e);
        const b = confirmStep(s, e);
        expect(CONFIRM_STATES).toContain(a.state);
        expect(a).toEqual(b);
      }
  });

  it("keep . cancel = id and escape . cancel = id, with nothing emitted", () => {
    for (const close of ["keep", "escape"] as const) {
      const opened = confirmStep("idle", "cancel");
      expect(opened).toEqual({ state: "confirming" });
      expect(confirmStep(opened.state, close)).toEqual({ state: "idle" });
      expect(run("idle", ["cancel", close])).toBe("idle");
    }
  });

  it("cancel is idempotent: cancel . cancel = cancel", () => {
    expect(run("idle", ["cancel", "cancel"])).toBe(run("idle", ["cancel"]));
    expect(confirmStep("confirming", "cancel").emit).toBeUndefined();
  });

  it("throw emits discard only from confirming, and returns to idle", () => {
    expect(confirmStep("confirming", "throw")).toEqual({ state: "idle", emit: "discard" });
    expect(confirmStep("idle", "throw")).toEqual({ state: "idle" });
  });

  it("send and skip emit only from idle; the confirm swallows them", () => {
    expect(confirmStep("idle", "send")).toEqual({ state: "idle", emit: "send" });
    expect(confirmStep("idle", "skip")).toEqual({ state: "idle", emit: "skip" });
    expect(confirmStep("confirming", "send")).toEqual({ state: "confirming" });
    expect(confirmStep("confirming", "skip")).toEqual({ state: "confirming" });
  });

  it("keep, escape and throw are no-ops from idle (the composer owns no global keys)", () => {
    for (const e of ["keep", "escape", "throw"] as const)
      expect(confirmStep("idle", e)).toEqual({ state: "idle" });
  });

  it("every emit leaves the machine idle", () => {
    for (const s of CONFIRM_STATES)
      for (const e of CONFIRM_EVENTS) {
        const r = confirmStep(s, e);
        if (r.emit) expect(r.state).toBe("idle");
      }
  });

  it("discard is the only emit reachable through the confirm", () => {
    const viaConfirm = CONFIRM_EVENTS.map((e) => confirmStep("confirming", e).emit).filter(Boolean);
    expect(viaConfirm).toEqual(["discard"]);
  });
});
