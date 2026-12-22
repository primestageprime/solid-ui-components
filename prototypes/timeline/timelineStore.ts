// The Timeline page's state and its pure reducers (sample data only).
import { type ScenarioId, firstFiringIndex } from "./model";
import { createPrototypeStore } from "../page-kit/store";

export interface TimelineState {
  readonly scenario: ScenarioId;
  readonly day: number;
  readonly selected: string | null;
  readonly showAll: boolean;
  readonly query: string;
}

const seed: TimelineState = { scenario: "baseline", day: firstFiringIndex("baseline"), selected: "payroll", showAll: false, query: "" };

export const [timeline, act] = createPrototypeStore(seed, {
  pickScenario: (s: TimelineState, scenario: ScenarioId) => ({ ...s, scenario }),
  focusDay: (s: TimelineState, day: number) => ({ ...s, day }),
  selectItem: (s: TimelineState, selected: string | null) => ({ ...s, selected }),
  toggleShowAll: (s: TimelineState) => ({ ...s, showAll: !s.showAll }),
  setQuery: (s: TimelineState, query: string) => ({ ...s, query }),
});
