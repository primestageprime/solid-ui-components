import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DatedJumpRow } from "./DatedJumpRow";

afterEach(cleanup);

const JUMPS = [
  { id: "ada", label: "Ada — starts Jan 3", hint: "Show Ada on that day", reachable: true },
  { id: "ben", label: "Ben — starts Jun 1", hint: "After the end of the chart", reachable: false },
];

describe("DatedJumpRow", () => {
  it("goes to a day in reach, and says why another is not", () => {
    const onJump = vi.fn();
    render(() => <DatedJumpRow label="Starts later:" jumps={JUMPS} onJump={onJump} />);
    const [ada, ben] = screen.getAllByRole<HTMLButtonElement>("button");
    fireEvent.click(ada);
    fireEvent.click(ben);
    expect(onJump).toHaveBeenCalledExactlyOnceWith("ada");
    expect([ada.disabled, ben.disabled]).toEqual([false, true]);
    expect(ben.title).toBe("After the end of the chart");
  });

  it("draws nothing with no jumps", () => {
    const { container } = render(() => <DatedJumpRow label="Starts later:" jumps={[]} onJump={() => {}} />);
    expect(container.textContent).toBe("");
  });
});
