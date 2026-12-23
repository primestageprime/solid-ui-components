// Every view of every app. Pages import from here and nowhere else, so the list
// of overrides can't miss one.
import { idle, overriding } from "../model";
import { compose, licenses, timeline } from "./forecasting";

export const VIEWS = { compose, licenses, timeline } as const;

/** Every override as text: where, what held, what holds now, why, who says so. */
export const overridesAsText = (): string => overriding(Object.values(VIEWS)).map((o) => [
  `${o.topic}, at ${o.change.at.path.join(" > ")} (${o.change.at.level}, ${o.change.by})${idle(o) ? " CHANGES NOTHING" : ""}`,
  ...o.over.map((was) => `  held:    ${was?.says ?? "dropped"}`),
  `  now:     ${o.change.kind === "dropped" ? "dropped" : o.change.says}`,
  `  because: ${o.change.because}`,
  `  reaches: ${o.views.map((v) => v.path.at(-1)).join(", ")}`,
].join("\n")).join("\n\n");
