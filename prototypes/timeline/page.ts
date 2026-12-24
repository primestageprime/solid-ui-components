// The Timeline page's data: one typed model, written before any layout
// (skill step 1, item 7). The page is a pure function of `TimelinePage`; the
// prototype fills it from sample data, the app from its engine. Sample-free:
// types only.
//
// Checked against the app's Timeline (thorcasting-ui, 2026-12-24): every
// field below is one the app's route already reads from the engine
// (`projectionResultsStore`, `schedule_terms`, the evals store). Where the
// prototype and the app differ, the field's comment says so.

/** A day, YYYY-MM-DD. */
export type IsoDay = string & { readonly __isoDay: unique symbol };
/** Integer cents. */
export type Cents = number;

/** Anything the engine has not answered yet, or could not. A view shows
 *  `pending` as pending and `failed` with its reason, never a fallback. */
export type Read<T> =
  | { readonly kind: "pending" }
  | { readonly kind: "failed"; readonly reason: string }
  | { readonly kind: "ready"; readonly value: T };

export interface ScenarioRef {
  readonly id: string;
  readonly name: string;
  /** The scenario's identity on every chart and glyph. */
  readonly color: string;
  readonly shape: string;
}

/** The forecast's range on a day; absent where the engine gives none. */
export interface Range { readonly loCents: Cents; readonly hiCents: Cents }

/** One day of the chart. */
export interface DayCell {
  readonly day: IsoDay;
  readonly balanceCents: Cents;
  readonly netCents: Cents;
  readonly range: Range | null;
}

/** A day fact a rule can read. The same keys name a clause's reads, so the
 *  two sides light each other on hover. */
export type FactKey = "date" | "dayOfMonth" | "weekday" | "parity" | "in" | "out" | "net" | "balance" | "range";

export interface DayFact {
  readonly key: FactKey;
  readonly label: string;
  readonly value: string;
}

/** The focused day. */
export interface Day {
  readonly day: IsoDay;
  readonly inCents: Cents;
  readonly outCents: Cents;
  readonly netCents: Cents;
  readonly balanceCents: Cents;
  readonly range: Range | null;
  readonly facts: readonly DayFact[];
}

/** What an item is. Every forecast runs on lines, so a line is what every
 *  company has. On a company moved to Compose a line can also say which entry
 *  made it (`from`): a builder option, a plain line, or a line edit. An open
 *  item is a receivable or payable the engine adds from actuals at fold time;
 *  it is neither a line nor an option, and nothing in the app sets it. */
export type Entry =
  | { readonly kind: "builder option"; readonly builder: string; readonly label: string }
  | { readonly kind: "plain line" }
  | { readonly kind: "line edit"; readonly label: string };
export type ItemKind =
  | { readonly kind: "line"; readonly from: Entry | null }
  | { readonly kind: "open item" };

/** One row of the day's list. */
export interface ItemRow {
  readonly id: string;
  readonly name: string;
  readonly kind: ItemKind;
  readonly bucket: string;
  /** The day's signed effect on cash; 0 when it does not fire that day
   *  (shown only with "Show all"). */
  readonly netCents: Cents;
  readonly firesToday: boolean;
  /** The scenarios that hold it, for its glyphs. */
  readonly scenarioIds: readonly string[];
}

/** One clause of an item's rule, the facts it reads, and whether the focused
 *  day meets it (null: the day alone can't say). From the engine. */
export interface Clause { readonly text: string; readonly reads: readonly FactKey[]; readonly met: boolean | null }

/** An item's rule on the focused day: the engine's verdict and its clauses. */
export interface RuleOnDay {
  readonly fires: boolean | null;
  readonly clauses: readonly Clause[];
  /** Said under the clauses, e.g. that they are read on an earlier day. */
  readonly note?: string;
}

/** The chosen item. */
export interface ItemDetail {
  readonly id: string;
  readonly name: string;
  readonly kind: ItemKind;
  /** "−$18,500 → Staff": amount and who it goes to or comes from. */
  readonly amountCents: Cents;
  readonly party: string | null;
  /** The rule in clauses. The engine can refuse to cut a rule into clauses
   *  (the app shows its refusal); an open item has no rule. */
  readonly rule: Read<RuleOnDay> | { readonly kind: "none"; readonly why: string };
  /** The other days it fires within the horizon. */
  readonly otherDays: readonly IsoDay[];
  readonly scenarioIds: readonly string[];
  /** Where it is set; null where no screen sets it. */
  readonly whereSet: WhereSet | null;
}

/** Everything the page reads. */
export interface TimelineReads {
  readonly scenarios: readonly ScenarioRef[];
  readonly scenarioId: string;
  readonly horizonDays: number;
  readonly cells: Read<readonly DayCell[]>;
  readonly day: Read<Day>;
  readonly items: Read<readonly ItemRow[]>;
  readonly showAll: boolean;
  readonly query: string;
  readonly selected: Read<ItemDetail> | null;
}

/** Everything the page sends. Timeline writes nothing to the forecast, so no
 *  send can be refused; each one is page state the URL keeps (day, scenario,
 *  item) or a view setting. */
export interface TimelineSends {
  readonly pickScenario: (id: string) => void;
  readonly setHorizon: (days: number) => void;
  readonly focusDay: (day: IsoDay) => void;
  readonly selectItem: (id: string | null) => void;
  readonly setShowAll: (on: boolean) => void;
  readonly setQuery: (q: string) => void;
  /** Leaves the page for the screen where the item is set. */
  readonly openWhereSet: (to: WhereSet) => void;
}

/** Where an item is set (company constraint `links out`; Adlai 2026-12-24).
 *  The screen must show that exact item in that scenario, saved or not. */
export interface WhereSet {
  readonly screen: "builder" | "configure" | "actuals";
  /** The builder tab, for screen "builder". */
  readonly tab: string | null;
  readonly itemId: string;
  readonly scenarioId: string;
}

export interface TimelinePage { readonly reads: TimelineReads; readonly sends: TimelineSends }
