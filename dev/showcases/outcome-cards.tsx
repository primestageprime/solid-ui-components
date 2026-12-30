// OutcomeCards showcase — a live row that works as the Compose page does, then
// each state on its own. The fixed rows don't answer a press.
import { attrValue } from "../../src/internal/solid-compat";
import type { Component } from "solid-js";
import { createSignal } from "../../src/internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { toggleSelected } from "../../src/components/CashflowCompareCard";
import {
  type Outcome,
  OutcomeCards,
  type OutcomePlace,
  placeAmong,
} from "../../src/components/OutcomeCards";
import { MutedBody, SectionTitle } from "../../src/components/Text";
import {
  BASELINE_SCENARIO,
  FORECASTS,
  LONG_NAMES,
  manyForecasts,
  type SampleForecast,
} from "./forecastSample";

const PAGE: readonly SampleForecast[] = [BASELINE_SCENARIO, ...FORECASTS];
const MANY = manyForecasts(12);

/** The cards of `forecasts` when `selected` is selected, in that order. */
const cards = (
  forecasts: readonly SampleForecast[],
  selected: readonly string[] = [],
): Outcome[] =>
  forecasts.map((f) => ({
    ...f,
    kind: "figures",
    place: placeAmong(selected, f.id),
  }));

const TRIED: OutcomePlace = { side: "secondary", held: false };

const UNFINISHED: readonly Outcome[] = [
  { kind: "loading", id: "next", name: "Next summer", color: "var(--sui-series-1)" },
  {
    kind: "failed",
    id: "both",
    name: "Both prices",
    color: "var(--sui-series-2)",
    reasons: [
      "Two options set the seat price from May 1.",
      "The new shop has no opening day.",
    ],
  },
  ...cards([FORECASTS[0]]),
];

const still = () => {};

const State: Component<{
  caption: string;
  room?: "phone";
  children: JSX.Element;
}> = (props) => (
  <>
    <MutedBody>{props.caption}</MutedBody>
    <div class="outcome-cards-demo" data-room={attrValue(props.room)}>
      {props.children}
    </div>
  </>
);

/** Presses and hovers do what they do on the Compose page. */
const Live: Component = () => {
  const [selected, setSelected] = createSignal<readonly string[]>([]);
  const [lit, setLit] = createSignal<string | null>(null);
  return (
    <OutcomeCards
      outcomes={cards(PAGE, selected())}
      onPress={(id) => setSelected((ids) => toggleSelected(ids, id))}
      onHover={setLit}
      litId={lit()}
    />
  );
};

export const OutcomeCardsShowcase: Component = () => (
  <div class="component-section component-section--full">
    <div class="example-group">
      <SectionTitle>OutcomeCards</SectionTitle>
      <State caption="Live, as on the Compose page. Each pinned scenario has a card. Press and hover them.">
        <Live />
      </State>
      <State caption="None selected. The first card is the Baseline. It has no look of its own.">
        <OutcomeCards outcomes={cards(PAGE)} onPress={still} />
      </State>
      <State caption="One selected. The others fade.">
        <OutcomeCards outcomes={cards(PAGE, ["busy"])} onPress={still} />
      </State>
      <State caption="Two selected: the primary and the secondary.">
        <OutcomeCards outcomes={cards(PAGE, ["busy", "shop"])} onPress={still} />
      </State>
      <State caption="Three selected. No card shows a side.">
        <OutcomeCards
          outcomes={cards(PAGE, ["busy", "shop", "lean"])}
          onPress={still}
        />
      </State>
      <State caption="Hover, held in place on Quiet winter: none selected, then a pair selected.">
        <OutcomeCards outcomes={cards(PAGE)} onPress={still} litId="quiet" />
      </State>
      <State caption="">
        <OutcomeCards
          outcomes={cards(PAGE, ["busy", "shop"])}
          onPress={still}
          litId="quiet"
        />
      </State>
      <State caption="A side that is only tried, before a press. The Compose page doesn't use it.">
        <OutcomeCards
          outcomes={cards(FORECASTS, ["busy"]).map((o) =>
            o.id === "quiet" ? { ...o, place: TRIED } : o,
          )}
          onPress={still}
        />
      </State>
      <State caption="Long names, not selected and as a pair.">
        <OutcomeCards outcomes={cards(LONG_NAMES)} onPress={still} />
      </State>
      <State caption="">
        <OutcomeCards
          outcomes={cards(LONG_NAMES, LONG_NAMES.map((f) => f.id))}
          onPress={still}
        />
      </State>
      <State caption="On its way, no result, and finished. The first two show no figure.">
        <OutcomeCards outcomes={UNFINISHED} onPress={still} />
      </State>
      <State caption="One card.">
        <OutcomeCards outcomes={cards([FORECASTS[0]])} onPress={still} />
      </State>
      <State caption="Two cards.">
        <OutcomeCards outcomes={cards(FORECASTS.slice(0, 2))} onPress={still} />
      </State>
      <State caption="Twelve cards. A full row wraps.">
        <OutcomeCards outcomes={cards(MANY)} onPress={still} />
      </State>
      <State caption="On a phone, with a pair selected." room="phone">
        <OutcomeCards outcomes={cards(PAGE, ["busy", "shop"])} onPress={still} />
      </State>
    </div>
  </div>
);
