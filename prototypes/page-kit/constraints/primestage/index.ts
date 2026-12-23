// Every view of every app, and every component with constraints of its own. Pages import from here and nowhere else, so the list
// of overrides can't miss one.
import { atLevel, idle, inShort, overriding } from "../model";
import * as company from "./company";
import * as forecasting from "./forecasting";

/** Exporting a view from its app's file is all it takes to be here. */
export const VIEWS = atLevel("view", forecasting);
/** A component that isn't here has exactly what `sui` holds. */
export const COMPONENTS = atLevel("component", company);

/** Every override as text: where, what held, what holds now, why, who says so. */
export const overridesAsText = (): string => overriding([...Object.values(VIEWS), ...Object.values(COMPONENTS)]).map((o) => [
  `${o.topic}, at ${o.change.at.path.join(" > ")} (${o.change.at.level}, ${o.change.by})${idle(o) ? " CHANGES NOTHING" : ""}`,
  ...o.over.map((was) => `  held:    ${was === null ? "dropped" : inShort(was)}`),
  `  now:     ${o.change.kind === "dropped" ? "dropped" : o.change.today}`,
  `  because: ${o.change.because}`,
  ...(o.change.wrong === undefined ? [] : [`  A LAW, overridden knowing: ${o.change.wrong}`]),
  `  reaches: ${o.reaches.map((p) => p.path.at(-1)).join(", ")}`,
].join("\n")).join("\n\n");
