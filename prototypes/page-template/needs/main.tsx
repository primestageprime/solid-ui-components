// STARTER: the constraints-first step for a page (sui-page-design, step 1).
// Build: TARGET=needs npx vite build. Everything but the data is the kit's.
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
import { CANDIDATES, type Id } from "./candidates";
import { view } from "./constraints";

loadGreyTheme();
const search = Object.values(import.meta.glob<Search>("./search.json", { eager: true, import: "default" }))[0];

const NEEDS = needsOf(view, { dates: "parts" });
const RELATIONS: readonly Relation<Id>[] = [
  { a: "pick team", kind: "controls", b: ["see people"], why: "The list is of the chosen team.", by: "Sam" },
  { a: "find person", kind: "controls", b: ["see people"], why: "Typing narrows the list.", by: "Claude" },
];
const LAYOUTS: readonly Layout<Id>[] = [
  { name: "Picker over the list", trade: "Every relation holds. The list gets the full width.", against: [],
    rows: [{ grow: 0, columns: [{ grow: 1, regions: [{ needs: ["pick team"], grow: 0 }] }] }, { grow: 1, columns: [{ grow: 1, regions: [{ needs: ["find person", "see people"], grow: 1 }] }] }] },
  { name: "Picker beside the list", trade: "The picker stays in view while the list scrolls, at the cost of width.", against: [],
    rows: [{ grow: 1, columns: [{ grow: 1, regions: [{ needs: ["pick team"], grow: 0 }] }, { grow: 3, regions: [{ needs: ["find person", "see people"], grow: 1 }] }] }] },
];
// A round: questions with closed answers, and the answers that can't hold together.
const QUESTIONS = {
  many: { ask: "How many people can a team have?", answers: { few: "Under 20", many: "Hundreds" } },
  find: { ask: "Is finding by name needed?", answers: { yes: "Yes", no: "No, the list is enough" } },
} as const;
const RULES: readonly Never<typeof QUESTIONS>[] = [{ together: { many: "many", find: "no" }, because: "Hundreds of rows can't be scanned by eye." }];
const [given, setGiven] = createAnswers("template-rounds", QUESTIONS);
const [notYet, setNotYet] = createNotYet("template-rounds", QUESTIONS);
const [said] = createSaid("template");

const page = createNeedsPage<Id>({ key: "template", needs: NEEDS, candidates: CANDIDATES, relations: RELATIONS, layouts: LAYOUTS, search,
  places: { company: "Example Co", app: "Directory", view: "Team" } });

// The page's order (Adlai 2026-12-23): the open questions first, everything
// settled rolled into one line, then the page so far with the picked parts
// live, then what is still to pick.
render(() => (
  <main class="nd-page">
    <h1>Team, constraints first</h1>
    <p class="nd-lead">First, what this page is for. Its parts and how they relate follow, and the layout comes last, from those. Answer in any order.</p>
    <SendRound key="template" said={() => ({ ...saidOf(QUESTIONS, given(), notYet()), ...page.said() })} />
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
