import { fireEvent, render, screen } from "@solidjs/testing-library";
import { ownedRef, createSignal } from "../../internal/solid-compat";
import { expect, it, vi } from "vitest";
import { ChoicePanel, NoChoices } from "./ChoicePanel";

it("scrolls to the top when the filter or the sort changes, and only then", () => {
  const [key, setKey] = createSignal("a");
  const [hint, setHint] = createSignal("Press one");
  const scrollTo = vi.fn();
  render(() => (
    <div ref={ownedRef((el) => Object.assign(el, { scrollTo }))} style={{ "overflow-y": "auto" }}>
      <ChoicePanel
        label="Options"
        hint={hint()}
        cardSize={2}
        filter={{ label: "Filter options", placeholder: "Filter", words: "", kinds: [], onWords: () => {}, onPick: () => {} }}
        sort={{ options: [{ id: "day", label: "Start day" }], picked: "day", onPick: () => {} }}
        topKey={key()}
      >
        cards
      </ChoicePanel>
    </div>
  ));
  screen.getByText("Options");
  setHint("Open a plan first");
  screen.getByText("Open a plan first");
  expect(scrollTo).not.toHaveBeenCalled();
  setKey("b");
  expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
  // The page gave no way to change it.
  expect(screen.queryByText("Per card")).toBeNull();
});

it("offers the way out of an empty panel", () => {
  const onClick = vi.fn();
  render(() => <NoChoices empty={{ message: "Nothing matches.", action: { label: "Show all", onClick } }} />);
  screen.getByText("Nothing matches.");
  fireEvent.click(screen.getByRole("button", { name: "Show all" }));
  expect(onClick).toHaveBeenCalledTimes(1);
});
