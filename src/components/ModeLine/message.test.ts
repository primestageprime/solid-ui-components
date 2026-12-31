import { createRoot } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type ModeLineEvent,
  type ModeLineState,
  createModeLineMessages,
  holdMs,
  LEAVE_MS,
  quiet,
  stepModeLine,
} from "./message";

const run = (events: readonly ModeLineEvent[]): ModeLineState =>
  events.reduce(stepModeLine, quiet);
const post = (text: string): ModeLineEvent => ({ kind: "post", text });

describe("stepModeLine", () => {
  it("holds a posted message", () => {
    expect(run([post("Saved")]).message).toEqual({
      id: 1,
      text: "Saved",
      leaving: false,
    });
  });

  it("keeps the words while the message leaves, then goes quiet", () => {
    const leaving = run([post("Saved"), { kind: "leave", id: 1 }]);
    expect(leaving.message).toEqual({ id: 1, text: "Saved", leaving: true });
    expect(stepModeLine(leaving, { kind: "clear", id: 1 }).message).toBeNull();
  });

  it("shows the newest message, over one that holds or leaves", () => {
    const newest = { id: 2, text: "B", leaving: false };
    expect(run([post("A"), post("B")]).message).toEqual(newest);
    expect(
      run([post("A"), { kind: "leave", id: 1 }, post("B")]).message,
    ).toEqual(newest);
  });

  it("gives the same words a new id, so they show again", () => {
    expect(run([post("Saved"), post("Saved")]).message?.id).toBe(2);
    expect(
      run([post("Saved"), { kind: "clear", id: 1 }, post("Saved")]).message?.id,
    ).toBe(2);
  });

  it("ignores an event for a message that is no longer shown", () => {
    const state = run([post("A"), post("B")]);
    expect(stepModeLine(state, { kind: "leave", id: 1 })).toBe(state);
    expect(stepModeLine(state, { kind: "clear", id: 1 })).toBe(state);
    expect(stepModeLine(quiet, { kind: "leave", id: 1 })).toBe(quiet);
  });
});

describe("holdMs", () => {
  it("gives a longer message more time, from 3s to 7s", () => {
    expect(holdMs("Saved")).toBe(3000);
    expect(holdMs("x".repeat(50))).toBe(4500);
    expect(holdMs("x".repeat(500))).toBe(7000);
  });
});

describe("createModeLineMessages", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("holds a message, lets it leave, then goes quiet", () => {
    const line = createModeLineMessages();
    line.post("Saved");
    vi.advanceTimersByTime(holdMs("Saved") - 1);
    expect(line.message()?.leaving).toBe(false);
    vi.advanceTimersByTime(1);
    expect(line.message()?.leaving).toBe(true);
    vi.advanceTimersByTime(LEAVE_MS);
    expect(line.message()).toBeNull();
  });

  it("gives a newer message its whole time", () => {
    const line = createModeLineMessages();
    line.post("A");
    vi.advanceTimersByTime(2900);
    line.post("B");
    vi.advanceTimersByTime(2999);
    expect(line.message()).toEqual({ id: 2, text: "B", leaving: false });
  });

  it("stops its timer with its owner", () => {
    const dispose = createRoot((end) => {
      createModeLineMessages().post("Saved");
      return end;
    });
    expect(vi.getTimerCount()).toBe(1);
    dispose();
    expect(vi.getTimerCount()).toBe(0);
  });
});
