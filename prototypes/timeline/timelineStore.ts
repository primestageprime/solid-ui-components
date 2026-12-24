// The Timeline page's state and its pure reducers (sample data only). The
// day, the scenario and the chosen item ride in the address, as in the app,
// so a reload or a shared link keeps them.
import { createEffect } from "solid-js";
import { type FactKey, type ScenarioId, ITEMS, SCENARIOS, dayIndexOf, dayIso, firstFiringIndex } from "./model";
import { createPrototypeStore } from "../page-kit/store";

export interface TimelineState {
  readonly scenario: ScenarioId;
  readonly day: number;
  readonly selected: string | null;
  readonly showAll: boolean;
  readonly query: string;
  /** The day fact under the pointer, in the rule or the day panel. */
  readonly hot: FactKey | null;
}

const fromAddress = (): Partial<TimelineState> => {
  const q = new URLSearchParams(location.search);
  const scenario = SCENARIOS.find((x) => x.id === q.get("scenario"))?.id;
  const item = ITEMS.find((x) => x.id === q.get("item"))?.id;
  const day = dayIndexOf(q.get("day"));
  return { ...(scenario ? { scenario } : {}), ...(item ? { selected: item } : {}), ...(day === null ? {} : { day }) };
};
const start: TimelineState = { scenario: "baseline", day: firstFiringIndex("baseline"), selected: "payroll", showAll: false, query: "", hot: null };
const seed: TimelineState = { ...start, ...fromAddress() };

export const [timeline, act] = createPrototypeStore(seed, {
  pickScenario: (s: TimelineState, scenario: ScenarioId) => ({ ...s, scenario }),
  focusDay: (s: TimelineState, day: number) => ({ ...s, day }),
  selectItem: (s: TimelineState, selected: string | null) => ({ ...s, selected }),
  toggleShowAll: (s: TimelineState) => ({ ...s, showAll: !s.showAll }),
  setQuery: (s: TimelineState, query: string) => ({ ...s, query }),
  setHot: (s: TimelineState, hot: FactKey | null) => ({ ...s, hot }),
});

/** Keeps the address in step with the page; call once from the page's root. */
export const syncAddress = (): void => createEffect(() => {
  const t = timeline();
  const q = new URLSearchParams(location.search);
  q.set("day", dayIso(t.day));
  q.set("scenario", t.scenario);
  if (t.selected) q.set("item", t.selected); else q.delete("item");
  history.replaceState(history.state, "", `${location.pathname}?${q.toString()}${location.hash}`);
});
