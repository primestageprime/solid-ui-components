// Every view of every app, and every component with constraints of its own. Pages import from here and nowhere else, so the list
// of overrides can't miss one.
import { type Scope, idle, overriding } from "../model";
import { appTopBar } from "./company";
import { compose, licenses, payroll, timeline } from "./forecasting";

export const VIEWS = { compose, licenses, payroll, timeline } as const;
/** A component that isn't here has exactly what `sui` holds. */
export const COMPONENTS: Readonly<Record<string, Scope<"component", string>>> = { appTopBar };

/** Every override as text: where, what held, what holds now, why, who says so. */
export const overridesAsText = (): string => overriding([...Object.values(VIEWS), ...Object.values(COMPONENTS)]).map((o) => [
  `${o.topic}, at ${o.change.at.path.join(" > ")} (${o.change.at.level}, ${o.change.by})${idle(o) ? " CHANGES NOTHING" : ""}`,
  ...o.over.map((was) => `  held:    ${was?.says ?? "dropped"}`),
  `  now:     ${o.change.kind === "dropped" ? "dropped" : o.change.says}`,
  `  because: ${o.change.because}`,
  `  reaches: ${o.reaches.map((p) => p.path.at(-1)).join(", ")}`,
].join("\n")).join("\n\n");
