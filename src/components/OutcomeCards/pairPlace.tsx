// pairPlace — which side of a compared pair a thing is: "Primary" or
// "Secondary". One wording and one look for every part that shows the pair
// (OutcomeCards, NamedPair).
import type { Component } from "solid-js";
import { SmStatusBadge } from "../Badge";

/** The two sides of a comparison. The secondary is read against the primary. */
export type PairPlace = "primary" | "secondary";

const PLACE_NAME: Record<PairPlace, string> = {
  primary: "Primary",
  secondary: "Secondary",
};

/** `held` is false while the place is only tried, by a hover. */
export const PairPlaceBadge: Component<{ place: PairPlace; held: boolean }> = (
  props,
) => (
  <SmStatusBadge variant={props.held ? "info" : "neutral"}>
    {PLACE_NAME[props.place]}
  </SmStatusBadge>
);
