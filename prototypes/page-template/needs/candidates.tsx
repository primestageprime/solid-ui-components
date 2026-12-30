// STARTER: the SUI parts that might meet each need, live on sample data. Each
// says which needs it meets, what it does that no need asks for, what it lacks.
import { type Component, For } from "solid-js";
import { createSignal } from "../../../src/internal/solid-compat";
import { ListItem, Picker, ScrollList, SearchInput } from "../../../src/index";
import type { Candidate } from "../../page-kit/constraints/needs";
import type { view } from "./constraints";

export type Id = keyof typeof view.holds;
const PEOPLE = [{ name: "Ada", role: "Engineer" }, { name: "Grace", role: "Lead" }, { name: "Linus", role: "Engineer" }];
const [query, setQuery] = createSignal("");
const [team, setTeam] = createSignal<"core" | "web">("core");

const TeamPicker: Component = () => (
  <Picker label="Team" options={[{ id: "core", label: "Core" }, { id: "web", label: "Web" }]} picked={team()} onPick={setTeam} />
);
const People: Component = () => (
  <ScrollList>
    <For each={PEOPLE.filter((p) => p.name.toLowerCase().includes(query().toLowerCase()))}>{(p) => <ListItem secondary={p.role}>{p.name}</ListItem>}</For>
  </ScrollList>
);
const Find: Component = () => <SearchInput aria-label="Find a person" value={query()} onInput={(e) => setQuery(e.currentTarget.value)} onClear={() => setQuery("")} />;
const FindAndList: Component = () => <div style={{ display: "flex", "flex-direction": "column", gap: "8px" }}><Find /><People /></div>;

export const CANDIDATES: readonly Candidate<Id>[] = [
  { part: "List with search (composed)", covers: ["see people", "find person"], over: [], short: [], breaks: [], why: "A search box over the list; typing narrows it.", demo: FindAndList },
  { part: "ScrollList", covers: ["see people"], over: [], short: [], breaks: [], why: "One row per person, the role under the name.", demo: People },
  { part: "SearchInput", covers: ["find person"], over: [], short: [], breaks: [], why: "A search box with a clear button.", demo: Find },
  { part: "Picker", covers: ["pick team"], over: [], short: [], breaks: [], why: "SUI's one pick-one drop-down.", demo: TeamPicker },
];
