// The constraints-first page, for any page run: the needs by level, live SUI
// candidates per need with how far the picks meet each, how the needs relate,
// and the layouts that follow, drawn with the picked parts. A page gives only
// data (needs.ts); every status here is derived from the picks.
import { attrValue } from "../../../src/internal/solid-compat";
import { type Accessor, type Component, For, Match, Show, Switch, createMemo } from "solid-js";
import { createSignal } from "../../../src/internal/solid-compat";
import type { JSX } from "@solidjs/web";
import { NavTabs, OutlinedButton, PrimaryButton, SmStatusBadge, SubHeader } from "../../../src/index";
import { type Level, inShort } from "./model";
import {
  type Candidate, type Layout, type Need, type Picks, type Placed, type Relation, type Status,
  candidatesFor, chosenOf, claimed, none, distinctLayouts, judge, largestFits, picked, placeAll, regionsOf, statusWords,
} from "./needs";
import type { Search } from "../searched";
import { createKept } from "./kept";
import "./needs.css";

export interface NeedsPageSpec<Id extends string> {
  /** Names this page's stored picks. */
  readonly key: string;
  readonly needs: readonly Need<Id>[];
  readonly candidates: readonly Candidate<Id>[];
  readonly relations: readonly Relation<Id>[];
  readonly layouts: readonly Layout<Id>[];
  /** Which layouts the answers so far leave possible (reactive); all by default. */
  readonly allows?: (l: Layout<Id>) => boolean;
  /** What each level is for this page, e.g. { app: "Shop", view: "Orders" }. */
  readonly places?: Partial<Record<Level, string>>;
  /** SUI's search, rerun on every build (the folder's needs.json). */
  readonly search?: Search;
  /** Behaviour needs a round has answered (rounds.tsx). */
  readonly answered?: Accessor<Readonly<Partial<Record<Id, string>>>>;
}

export const createNeedsPage = <Id extends string>(spec: NeedsPageSpec<Id>) => {
  const isRecord = (raw: unknown): raw is Readonly<Record<string, unknown>> => typeof raw === "object" && raw !== null && !Array.isArray(raw);
  const [picks, setPicks] = createKept<Picks<Id>>(`${spec.key}-picks`,
    (raw) => (isRecord(raw) ? (Object.fromEntries(Object.entries(raw).filter(([, v]) => typeof v === "string")) as Picks<Id>) : none<Id>()));
  // Needs where no candidate is right: the answer is "build something else" (Adlai 2026-12-23).
  const [elsewise, setElsewise] = createKept<readonly Id[]>(`${spec.key}-else`,
    (raw) => (Array.isArray(raw) ? raw.filter((v): v is Id => typeof v === "string") : []));
  const isElse = (n: Id): boolean => elsewise().includes(n);
  const toggleElse = (n: Id): void => setElsewise(isElse(n) ? elsewise().filter((x) => x !== n) : [...elsewise(), n]);
  const [layoutName, setLayoutName] = createKept<string>(`${spec.key}-layout`, (raw) => (typeof raw === "string" ? raw : spec.layouts[0]?.name ?? ""));
  const chosen = createMemo(() => chosenOf(picks(), spec.candidates));
  const partFor = (n: Id): Candidate<Id> | undefined => chosen().find((c) => c.part === picks()[n]) ?? chosen().find((c) => c.covers.includes(n));
  const possible = (): readonly Layout<Id>[] => spec.layouts.filter((l) => spec.allows?.(l) ?? true);
  const offered = createMemo(() => distinctLayouts(possible(), partFor));
  const layout = (): Layout<Id> | undefined => offered().find((l) => l.name === layoutName()) ?? offered()[0];
  const statuses = createMemo((): ReadonlyMap<Id, Status> => {
    const j = { picks: picks(), chosen: chosen(), layout: layout(), answered: spec.answered?.() ?? none<Id>() };
    return new Map(spec.needs.map((n) => [n.id, judge(n, j)] as const));
  });
  const needOf = (id: Id): Need<Id> => spec.needs.find((n) => n.id === id)!;
  const statusOf = (id: Id): Status => statuses().get(id)!;
  const words = (id: Id): string => statusWords(needOf(id), statusOf(id));
  const count = (kind: Status["kind"]): number => [...statuses().values()].filter((s) => s.kind === kind).length;
  const pickAll = (): void => setPicks({ ...largestFits(spec.needs, spec.candidates), ...picks() });

  /** A need's id, ticked once checked or judged; the same mark wherever a need is named. */
  const sure = (id: Id): boolean => statusOf(id).kind === "checked" || statusOf(id).kind === "judged";
  const NeedChip: Component<{ id: Id }> = (p) => (
    <span class="nd-chip" data-state={attrValue(statusOf(p.id).kind)} title={words(p.id)}>{sure(p.id) ? "✓ " : ""}{p.id}</span>
  );
  const StatusBadge: Component<{ id: Id }> = (p) => (
    <Switch>
      <Match when={statusOf(p.id).kind === "checked"}><SmStatusBadge variant="compliant">Checked</SmStatusBadge></Match>
      <Match when={statusOf(p.id).kind === "judged"}><SmStatusBadge variant="info">Judged</SmStatusBadge></Match>
      <Match when={statusOf(p.id).kind === "unchecked"}><SmStatusBadge variant="pending">Not checked</SmStatusBadge></Match>
      <Match when={statusOf(p.id).kind === "partly"}><SmStatusBadge variant="warning">Partly</SmStatusBadge></Match>
      <Match when={statusOf(p.id).kind === "open"}><SmStatusBadge variant="neutral">Open</SmStatusBadge></Match>
    </Switch>
  );
  const Tally: Component = () => (
    <b>{[`Of ${spec.needs.length} needs: ${count("checked")} checked`, `${count("judged")} judged`, `${count("unchecked")} not checked`, ...(count("partly") ? [`${count("partly")} partly`] : []), ...(count("open") ? [`${count("open")} open`] : [])].join(", ")}</b>
  );
  const By: Component<{ by: string }> = (p) => <span class="nd-by" data-by={attrValue(p.by)}>{p.by === "Claude" ? "proposal, keep or cut" : p.by}</span>;
  const Overrides: Component<{ n: Need<Id> }> = (p) => (
    <For each={p.n.overrides}>{(o) => <p class="nd-override">{`Overridden at ${o.level} by ${o.by}, because ${o.because}`}</p>}</For>
  );

  const Problem: Component<{ n: Need<Id> }> = (p) => (
    <>{p.n.says.problem}<Show when={p.n.guessed}><span class="nd-muted"> (Claude's guess at the problem)</span></Show></>
  );
  const Answer: Component<{ n: Need<Id> }> = (p) => (
    <>
      <Show when={p.n.says.today}>{(today) => <span class="nd-answer"><b>Today:</b> {today()}</span>}</Show>
      <span class="nd-answer"><b>Breaks it:</b> {p.n.says.breaks}</span>
    </>
  );

  /** Step 1: the needs, grouped by level, widest first. */
  const NeedsList: Component = () => {
    const levels = () => [...new Set(spec.needs.map((n) => n.level))];
    return (
      <For each={levels()}>{(level) => (
        <section class="nd-level">
          <h3>{level}{spec.places?.[level] ? ` · ${spec.places[level]}` : ""}</h3>
          <ol class="nd-needs">
            <For each={spec.needs.filter((n) => n.level === level)}>{(n) => (
              <li><NeedChip id={n.id} /> <Show when={n.law}><span class="nd-law" title="A law: breaking it misleads people about money or shows something private. Only a person who is absolutely sure overrides it.">Law</span> </Show><Problem n={n} /> <By by={n.by} /><Show when={n.judged !== "part"}><span class="nd-muted">{` (${n.judged === "parts" ? "every part keeps to it" : n.judged === "layout" ? "the layout decides" : "a question, not a part"})`}</span></Show><Answer n={n} /><Overrides n={n} /></li>
            )}</For>
          </ol>
        </section>
      )}</For>
    );
  };

  /** What the page is for: its own needs (the narrowest level), first on the
   *  page. Constraints first means purpose first; the layout comes last and
   *  follows from these (Adlai, 2026-12-23). */
  const Purpose: Component = () => {
    const own = () => { const levels = [...new Set(spec.needs.map((n) => n.level))]; const last = levels[levels.length - 1]; return spec.needs.filter((n) => n.level === last); };
    return (
      <ol class="nd-needs nd-purpose">
        <For each={own()}>{(n) => <li><NeedChip id={n.id} /> <Problem n={n} /> <By by={n.by} /><Answer n={n} /><Overrides n={n} /></li>}</For>
      </ol>
    );
  };

  const CandidateCard: Component<{ c: Candidate<Id>; need: Id; best: boolean }> = (p) => {
    const isChosen = () => picks()[p.need] === p.c.part;
    const adds = () => p.c.covers.filter((n) => !claimed(statusOf(n)));
    const meets = () => p.c.covers.includes(p.need);
    return (
      <div class="nd-card" data-chosen={attrValue(isChosen() ? "" : undefined)}>
        <div class="nd-card-head">
          <b>{p.c.part}</b>
          <Show when={p.best}><span class="nd-best">largest fit</span></Show>
          <span class="nd-grow" />
          <Show when={isChosen()} fallback={<OutlinedButton onClick={() => setPicks(picked(picks(), p.c, p.need))}>{meets() && p.c.covers.length > 1 ? `Pick for ${p.c.covers.join(", ")}` : meets() ? "Pick" : "Pick anyway"}</OutlinedButton>}>
            <PrimaryButton onClick={() => setPicks(picked(picks(), p.c, p.need))}>Picked</PrimaryButton>
          </Show>
        </div>
        <div class="nd-facts">
          <span>Meets {p.c.covers.length ? <For each={p.c.covers}>{(n) => <NeedChip id={n} />}</For> : "none in full"}</span>
          <Show when={!isChosen() && adds().length && chosen().length}><span><b>Would newly meet</b> <For each={adds()}>{(n) => <NeedChip id={n} />}</For></span></Show>
          <Show when={p.c.over.length}><span>Goes over: {p.c.over.join(", ")}</span></Show>
          <For each={p.c.short}>{(s) => <span>Short on <NeedChip id={s.need} />: {s.lacks}</span>}</For>
          <For each={p.c.breaks}>{(b) => <span>Breaks <NeedChip id={b.need} />: {b.how}</span>}</For>
        </div>
        <p class="nd-why">{p.c.why}</p>
        <div class="nd-live"><p.c.demo /></div>
      </div>
    );
  };

  const PartsFor: Component<{ need: Id }> = (p) => {
    const n = () => needOf(p.need);
    const list = () => candidatesFor(spec.candidates, p.need);
    const found = () => spec.search?.sections[p.need]?.parts.filter((f) => !spec.candidates.some((c) => c.part.includes(f.part))) ?? [];
    return (
      <section class="nd-need">
        <h3><NeedChip id={p.need} /> <Problem n={n()} /> <span class="nd-muted">{n().level}</span></h3>
        <p class="nd-why"><Answer n={n()} /></p>
        <p class="nd-status"><StatusBadge id={p.need} /> {words(p.need)}</p>
        <Overrides n={n()} />
        <Switch>
          <Match when={n().judged === "parts"}><p class="nd-why">No single part meets this; every part you pick keeps to it. The ones that don't:</p></Match>
          <Match when={n().judged === "layout"}><p class="nd-why">The layout decides this, in step 4.</p></Match>
          <Match when={n().judged === "behaviour"}><p class="nd-why">A question, not a part: answer it in a round.</p></Match>
        </Switch>
        <Show when={list().length || n().judged !== "part"} fallback={<p class="nd-gap">No SUI part meets this yet: a gap.</p>}>
          <For each={list()}>{(c, i) => <CandidateCard c={c} need={p.need} best={i() === 0 && c.covers.includes(p.need)} />}</For>
        </Show>
        <Show when={n().judged === "part"}>
          <div class="nd-else" data-chosen={attrValue(isElse(p.need) ? "" : undefined)}>
            <Show when={isElse(p.need)} fallback={<OutlinedButton onClick={() => toggleElse(p.need)}>{list().length ? "None of these: build something else" : "Build something else"}</OutlinedButton>}>
              <PrimaryButton onClick={() => toggleElse(p.need)}>Build something else (chosen)</PrimaryButton>
              <span class="nd-muted"> Tell Claude in the thread what's wrong with these, and it drafts a new part.</span>
            </Show>
          </div>
        </Show>
        <Show when={found().length}><p class="nd-found">SUI's search also found, not judged yet: {found().map((f) => f.part).join(", ")}.</p></Show>
      </section>
    );
  };

  /** Step 2: the needs down the side with how far each is met; the open one's parts beside them. */
  const PartsStep: Component = () => {
    const [need, setNeed] = createSignal<Id>(spec.needs[0]!.id);
    let panel: HTMLDivElement | undefined;
    const goTo = (n: Id): void => { setNeed(() => n); panel?.scrollIntoView({ block: "start" }); };
    const nextOpen = (): Id | undefined => {
      const i = spec.needs.findIndex((n) => n.id === need());
      return [...spec.needs.slice(i + 1), ...spec.needs.slice(0, i + 1)].find((n) => !claimed(statusOf(n.id)))?.id;
    };
    return (
      <div>
        <div class="nd-tally">
          <Tally />
          <Show when={nextOpen()}>{(n) => <PrimaryButton onClick={() => goTo(n())}>{`Go to ${n()}, the next one open`}</PrimaryButton>}</Show>
          <OutlinedButton onClick={pickAll}>Pick the largest fit for every need</OutlinedButton>
          <Show when={chosen().length}><OutlinedButton onClick={() => setPicks(none<Id>())}>Clear my picks</OutlinedButton></Show>
        </div>
        <div class="nd-two">
          <ol class="nd-index">
            <For each={spec.needs}>{(n) => (
              <li><button type="button" aria-current={attrValue(need() === n.id)} data-state={attrValue(statusOf(n.id).kind)} onClick={() => goTo(n.id)}>
                <span class="nd-index-head"><NeedChip id={n.id} /><span class="nd-index-by">{words(n.id)}</span><StatusBadge id={n.id} /></span>
                <span class="nd-index-text">{n.says.problem}</span>
              </button></li>
            )}</For>
          </ol>
          <div class="nd-main" ref={panel}><Show when={need()} keyed>{(n) => <PartsFor need={n} />}</Show></div>
        </div>
      </div>
    );
  };

  const partName = (n: Id): string => partFor(n)?.part ?? "nothing picked";
  /** Step 3: how the needs relate, with the parts picked for each side. */
  const Relations: Component = () => (
    <table class="nd-rel"><tbody>
      <For each={spec.relations}>{(r) => (
        <tr>
          <td><NeedChip id={r.a} /> <span class="nd-part">{partName(r.a)}</span></td>
          <td class="nd-kind">{r.kind}</td>
          <td><For each={r.b}>{(b) => <span class="nd-target"><NeedChip id={b} /> <span class="nd-part">{partName(b)}</span></span>}</For></td>
          <td class="nd-muted">{r.why} <By by={r.by} /></td>
        </tr>
      )}</For>
    </tbody></table>
  );

  const Slot: Component<{ placed: Placed<Id> }> = (p) => {
    const [open, setOpen] = createSignal(0);
    const tabs = () => p.placed.region.oneAtATime && p.placed.parts.length > 1;
    return (
      <div class="nd-slot" data-hug={attrValue(p.placed.region.grow === 0 ? "" : undefined)} style={{ "flex-grow": p.placed.region.grow }}>
        <span class="nd-slot-tag">{p.placed.region.needs.join(" · ")}</span>
        <Show when={tabs()}><NavTabs to="panels" label="Panel" items={p.placed.parts.map((c, i) => ({ id: String(i), label: c.part }))} current={String(open())} onOpen={(id) => setOpen(Number(id))} /></Show>
        <div class="nd-slot-body" data-stack={attrValue(tabs() ? undefined : "")}>
          <For each={p.placed.parts}>{(c, i) => <Show when={!tabs() || i() === open()}><div class="nd-slot-part"><c.demo /></div></Show>}</For>
        </div>
      </div>
    );
  };
  /** Last: the layouts that differ with these parts, drawn live, once every
   *  need that a part meets has one. Before that it says why it waits. */
  const Layouts: Component = () => {
    const placed = createMemo(() => { const l = layout(); return l ? placeAll(regionsOf(l), partFor) : new Map<never, never>(); });
    const rows = () => (layout()?.rows ?? []).map((r) => ({
      grow: r.grow, place: r.place,
      columns: r.columns.map((c) => ({ grow: c.grow, slots: c.regions.map((x) => placed().get(x)!).filter((x) => x.parts.length > 0) })).filter((c) => c.slots.length > 0),
    })).filter((r) => r.columns.length > 0);
    const unpicked = () => spec.needs.filter((n) => n.judged === "part" && !partFor(n.id)).map((n) => n.id);
    return (
      <Show when={!unpicked().length} fallback={<p class="nd-muted">{`The layout comes last: it follows from what the page is for, its parts and how they relate. ${unpicked().length} need${unpicked().length === 1 ? " has" : "s have"} no part yet.`}</p>}>
      <Show when={layout()} fallback={<p class="nd-gap">No layouts yet.</p>}>{(l) => (
        <>
          <NavTabs to="panels" label="Layout" items={offered().map((x) => ({ id: x.name, label: x.name }))} current={l().name} onOpen={(id) => setLayoutName(id)} />
          <p class="nd-trade">{l().trade}</p>
          <For each={l().against}>{(x) => <p class="nd-gap" data-warn="">{`Goes against ${x.need} (${needOf(x.need).level}): ${inShort(needOf(x.need).says)} Instead: ${x.instead} Choosing it is an override, with a reason.`}</p>}</For>
          <Show when={offered().length < possible().length}><p class="nd-muted">{`${possible().length - offered().length} more came out the same with these parts, so they aren't shown.`}</p></Show>
          <div class="nd-frame">
            <For each={rows()}>{(row) => (
              <Switch fallback={
                <div class="nd-row" data-hug={attrValue(row.grow === 0 ? "" : undefined)} style={{ flex: `${row.grow} 1 0` }}>
                  <For each={row.columns}>{(c) => <div class="nd-col" data-hug={attrValue(c.grow === 0 ? "" : undefined)} style={{ "flex-grow": c.grow }}><For each={c.slots}>{(s) => <Slot placed={s} />}</For></div>}</For>
                </div>
              }>
                <Match when={row.place === "sub-header"}>
                  <div class="nd-row" data-hug="" data-place="sub-header">
                    <SubHeader
                      start={<For each={row.columns.slice(0, 1)}>{(c) => <For each={c.slots}>{(s) => <Slot placed={s} />}</For>}</For>}
                      end={<For each={row.columns.slice(1)}>{(c) => <For each={c.slots}>{(s) => <Slot placed={s} />}</For>}</For>}
                    />
                  </div>
                </Match>
                <Match when={row.place === "app-header"}>
                  <div class="nd-row" data-hug="" data-place="app-header">
                    <For each={row.columns}>{(c) => <div class="nd-col" style={{ "flex-grow": 1 }}><For each={c.slots}>{(s) => <Slot placed={s} />}</For></div>}</For>
                  </div>
                </Match>
              </Switch>
            )}</For>
          </div>
        </>
      )}</Show>
      </Show>
    );
  };

  /** Everything settled, rolled into one line that expands, so it is out of
   *  the way (Adlai 2026-12-23): the needs by level, every need with its parts,
   *  `decided` is the rounds' own roll-up, if any. */
  const Settled: Component<{ decided?: JSX.Element }> = (p) => {
    const due = () => count("partly") + count("open");
    return (
      <details class="nd-roll">
        <summary><Tally /><Show when={due()}><span class="nd-muted">{` · ${due()} with no full pick, listed under the page`}</span></Show></summary>
        <Show when={p.decided}><details class="nd-more"><summary>What's decided, and why</summary>{p.decided}</details></Show>
        <details class="nd-more"><summary>{`Needs by level (${spec.needs.length})`}</summary><NeedsList /></details>
        <details class="nd-more"><summary>Every need with every part that could meet it</summary><PartsStep /></details>
      </details>
    );
  };
  /** The needs a part meets and no pick meets yet, each with its parts drawn live to pick
   *  from, or "build something else" (Adlai 2026-12-23: always shown, even a single
   *  candidate). Rules every part keeps to stay in Settled. */
  const openParts = (): readonly Need<Id>[] => spec.needs.filter((n) => n.judged === "part" && !claimed(statusOf(n.id)));
  const StillMissing: Component = () => (
    <Show when={openParts().length}>
      <h2>{`The parts, to see and pick (${openParts().length} open)`}</h2>
      <For each={openParts()}>{(n) => <PartsFor need={n.id} />}</For>
    </Show>
  );

  /** What the person picked on the page, for SendRound. */
  const said = (): Readonly<Record<string, string>> => ({
    ...Object.fromEntries(Object.entries(picks()).map(([n, part]) => [`Part for ${n}`, String(part)])),
    ...Object.fromEntries(elsewise().map((n) => [`Part for ${n}`, "none of these: build something else"])),
    ...(layout() && spec.needs.every((n) => n.judged !== "part" || partFor(n.id)) ? { Layout: layout()!.name } : {}),
  });

  return { picks, said, statusOf, NeedChip, StatusBadge, Tally, Purpose, NeedsList, PartsStep, Relations, Layouts, Settled, StillMissing };
};
