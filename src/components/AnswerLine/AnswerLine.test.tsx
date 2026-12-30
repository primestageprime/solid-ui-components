import { render, screen } from "@solidjs/testing-library";
import { createSignal } from "../../internal/solid-compat";
import { describe, expect, it } from "vitest";
import { AnswerLine, type AnswerLineValue } from "./index";

describe("AnswerLine", () => {
  it("keeps one status region while its answer changes", () => {
    const [answer, setAnswer] = createSignal<AnswerLineValue | null>(null);
    render(() => <AnswerLine answer={answer()} />);
    const region = screen.getByRole("status");
    expect(region.textContent).toBe("");
    const says = (value: AnswerLineValue) => {
      setAnswer(value);
      expect(screen.getByRole("status")).toBe(region);
      return region.textContent?.trim();
    };
    expect(says({ kind: "busy", words: "Connecting…" })).toBe("Connecting…");
    expect(says({ kind: "failed", words: "The code expired." })).toBe(
      "The code expired.",
    );
    expect(says({ kind: "failed", words: "Try again." })).toBe("Try again.");
    expect(says({ kind: "done", words: "Connected." })).toBe("Connected.");
  });
});
