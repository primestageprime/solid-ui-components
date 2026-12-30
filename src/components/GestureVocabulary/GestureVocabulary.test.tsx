import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { STARTER_VOCABULARY } from "../../handGestures/commands";
import type { GestureVocabularyProps } from "./GestureVocabulary";
import { GestureBindings } from "./variants";

describe("GestureVocabulary", () => {
  it("shows each gesture with its command", () => {
    const { container } = render(() => (
      <GestureBindings vocabulary={STARTER_VOCABULARY} onChange={() => {}} />
    ));
    expect(container.textContent).toContain("Pinch");
    expect(container.textContent).toContain("Press");
    expect(container.textContent).toContain("Swipe left");
  });

  it("marks the gesture made while recording", () => {
    const [heard, setHeard] = createSignal<GestureVocabularyProps["heard"]>();
    const onRecording = vi.fn();
    const view = render(() => (
      <GestureBindings
        vocabulary={STARTER_VOCABULARY}
        onChange={() => {}}
        heard={heard()}
        onRecording={onRecording}
      />
    ));
    setHeard({ gesture: "fist" });
    expect(view.container.textContent).not.toContain("You made");
    fireEvent.click(view.getByText("Record a gesture"));
    setHeard({ gesture: "two" });
    expect(view.container.textContent).toContain("You made: Two fingers");
    expect(onRecording.mock.calls).toEqual([[true], [false]]);
  });

  it("goes back to the starter set", () => {
    const onChange = vi.fn();
    const view = render(() => <GestureBindings vocabulary={{}} onChange={onChange} />);
    fireEvent.click(view.getByText("Back to the starter set"));
    expect(onChange).toHaveBeenCalledWith(STARTER_VOCABULARY);
  });
});
