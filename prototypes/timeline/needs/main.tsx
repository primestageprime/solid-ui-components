// Constraints first, on Timeline (Adlai 2026-12-22): the needs from the
// company down, a live SUI part per need, how they relate, and the layouts that
// follow. Everything but this page's data is the kit's (page-kit/constraints).
import { render } from "solid-js/web";
import "../../../src/styles/global.css";
import { loadGreyTheme } from "../../page-kit/greyTheme";
import type { Search } from "../../page-kit/searched";
import { type Layout, type Relation, needsOf } from "../../page-kit/constraints/needs";
import { createNeedsPage } from "../../page-kit/constraints/needsPage";
import type { Never } from "../../page-kit/constraints/narrow";
import { Rounds, createAnswers, createNotYet, saidOf } from "../../page-kit/constraints/rounds";
import { SendRound } from "../../page-kit/constraints/send";
import { BeingBuilt, createSaid } from "../../page-kit/constraints/said";
import { SuiGaps } from "../../page-kit/gaps";
import { GAPS } from "./gaps";
import { CANDIDATES } from "./candidates";
import { type Id, view } from "./constraints";
import { partRules } from "../../page-kit/constraints/primestage/company";

loadGreyTheme();
// Parts here are shown as components only: no blueprint marks on the header's holes.
document.documentElement.dataset.bpMarks = "off";
const search = Object.values(import.meta.glob<Search>("./search.json", { eager: true, import: "default" }))[0];

const NEEDS = needsOf(view, { ...partRules, "presence privacy": "parts", "one fold": "parts", "time scale": "parts", saving: "behaviour" });

const RELATIONS: readonly Relation<Id>[] = [
  { a: "pick scenario", kind: "controls", b: ["cash flow overview", "one day", "what fires", "other days", "why"], why: "Every figure on the page is of the chosen scenario.", by: "Claude" },
  { a: "horizon", kind: "controls", b: ["cash flow overview"], why: "The horizon is the chart's time range.", by: "Claude" },
  { a: "move day", kind: "controls", b: ["one day", "what fires"], why: "The focused day is what the day and its items describe.", by: "Claude" },
  { a: "what fires", kind: "controls", b: ["other days", "why"], why: "Picking an item shows its fire dates and its rule.", by: "Claude" },
  { a: "other days", kind: "controls", b: ["move day"], why: "Clicking one of its fire dates moves the focused day there.", by: "Claude" },
  { a: "cash flow overview", kind: "must be seen with", b: ["one day", "what fires"], why: "A day's detail is read against the whole cash flow.", by: "Adlai" },
  { a: "why", kind: "must be seen with", b: ["one day"], why: "Each clause of the rule lights the fact it read in the day.", by: "Claude" },
  { a: "other days", kind: "is the detail of", b: ["what fires"], why: "Dates and rule belong to the item picked in the list.", by: "Claude" },
];

const header = { grow: 0, place: "app-header", columns: [{ grow: 1, regions: [{ needs: ["header"], grow: 0 }] }] } as const;
const bar = { grow: 0, place: "sub-header", columns: [{ grow: 0, regions: [{ needs: ["pick scenario"], grow: 0 }] }, { grow: 0, regions: [{ needs: ["horizon"], grow: 0 }] }] } as const;
const LAYOUTS: readonly Layout<Id>[] = [
  { name: "Chart over three panels", trade: "Every relation holds, all at once. The chart gets half the height; under it the item detail is twice as wide as the list and the day, 1:2:1 as in the app.", against: [],
    rows: [header, bar, { grow: 1, columns: [{ grow: 1, regions: [{ needs: ["cash flow overview"], grow: 1 }] }] },
      { grow: 1, columns: [{ grow: 1, regions: [{ needs: ["what fires"], grow: 1 }] }, { grow: 2, regions: [{ needs: ["other days", "why"], grow: 1 }] }, { grow: 1, regions: [{ needs: ["one day"], grow: 1 }] }] }] },
  { name: "Chart beside a rail", trade: "Every relation holds. The chart takes the full height, but the item, its rule and the day share one narrow column.", against: [],
    rows: [header, bar, { grow: 1, columns: [{ grow: 2, regions: [{ needs: ["cash flow overview"], grow: 1 }] }, { grow: 1, regions: [{ needs: ["what fires", "other days", "why", "one day"], grow: 1 }] }] }] },
  { name: "Chart over one panel at a time", trade: "Most room for each panel, as on a phone. But the rule and the day it read are never on screen together.", against: [],
    rows: [header, bar, { grow: 1, columns: [{ grow: 1, regions: [{ needs: ["cash flow overview"], grow: 1 }] }] },
      { grow: 1, columns: [{ grow: 1, regions: [{ needs: ["what fires", "other days", "why", "one day"], grow: 1, oneAtATime: true }] }] }] },
];

// Questions about what the page is for, never about its layout: the layout
// comes last and follows from the answers (Adlai, 2026-12-23).
const QUESTIONS = {
  together: { ask: "When you check why an item paid out on a day, do you need that day's numbers beside the reason?", answers: { yes: "Yes, side by side", no: "No, one then the other is fine" } },
} as const;
const RULES: readonly Never<typeof QUESTIONS>[] = [];
const [given, setGiven] = createAnswers("timeline-rounds", QUESTIONS);
const [notYet, setNotYet] = createNotYet("timeline-rounds", QUESTIONS);
const [said] = createSaid("timeline");

// The answers decide which layouts can follow: needing both at once rules out one panel at a time.
const oneAtATime = (l: Layout<Id>): boolean => l.rows.some((r) => r.columns.some((c) => c.regions.some((x) => x.oneAtATime)));
const page = createNeedsPage<Id>({ key: "timeline", needs: NEEDS, candidates: CANDIDATES, relations: RELATIONS, layouts: LAYOUTS, allows: (l) => !(given().together === "yes" && oneAtATime(l)), search,
  places: { company: "PrimeStage", app: "Thorcasting", section: "Timeline", view: "Timeline" } });

render(() => (
  <main class="nd-page">
    <h1>Timeline, constraints first</h1>
    <p class="nd-lead">First, what this page is for. Its parts and how they relate follow, and the layout comes last, from those. Answer in any order, here or in the thread.</p>
    <SendRound key="timeline" said={() => ({ ...saidOf(QUESTIONS, given(), notYet()), ...page.said() })} />
    <BeingBuilt said={said()} />
    <h2>What this page is for</h2>
    <page.Purpose />
    <Rounds questions={QUESTIONS} rules={RULES} given={given()} onChange={setGiven} notYet={notYet()} onNotYet={setNotYet} />
    <page.StillMissing />
    <page.Settled />
    <h2>How the needs relate</h2>
    <page.Relations />
    <h2>The layout that follows</h2>
    <page.Layouts />
    <SuiGaps gaps={GAPS} />
  </main>
), document.getElementById("root")!);
