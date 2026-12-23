// OutcomeCards showcase — press up to two cards; a hover tries the free place.
import { type Component, createSignal } from "solid-js";
import { type Outcome, OutcomeCards } from "../../src/components/OutcomeCards";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import { FORECASTS } from "./forecastSample";

const SIDES = ["primary", "secondary"] as const;

export const OutcomeCardsShowcase: Component = () => {
  const [held, setHeld] = createSignal<readonly string[]>(["busy"]);
  const [hovered, setHovered] = createSignal<string | null>(null);
  const press = (id: string) =>
    setHeld((ids) =>
      ids.includes(id)
        ? ids.filter((x) => x !== id)
        : [...ids.slice(0, 1), id],
    );
  const placeOf = (id: string): Outcome["place"] => {
    const at = held().indexOf(id);
    if (at >= 0) return { side: SIDES[at], held: true };
    return hovered() === id && held().length < 2
      ? { side: SIDES[held().length], held: false }
      : undefined;
  };
  const outcomes = () =>
    FORECASTS.map((f): Outcome => ({ ...f, place: placeOf(f.id) }));
  return (
    <div class="component-section component-section--full">
      <div class="example-group">
        <SectionTitle>OutcomeCards</SectionTitle>
        <MutedBody>
          Press a card to make it the primary, and another to compare it. A
          hover tries the free place. The row fills the width, and wraps when it
          is full.
        </MutedBody>
        <div class="outcome-cards-demo">
          <OutcomeCards
            outcomes={outcomes()}
            onPress={press}
            onHover={setHovered}
          />
        </div>
        <div class="outcome-cards-demo" data-room="phone">
          <OutcomeCards outcomes={outcomes()} onPress={press} />
        </div>
      </div>
    </div>
  );
};
