// The run notebook: the prototype embedded live, then the run log and the
// friction list. A page's notebook/main.tsx calls renderNotebook with its own
// link, log and friction list.
import { type Component, Show } from "solid-js";
import { onMount } from "../../../src/internal/solid-compat";
import { render } from "@solidjs/web";
import { BaseTable, ScrollFillColumn, SectionTitle, TextBody, TightStack, loadTheme } from "../../../src/index";
import "./notebook.css";
import { type Gap, SuiGaps } from "../gaps";

/** The run log: when each step started and how it ended. Times are Pacific. */
export interface LogEntry {
  readonly start: string;
  readonly end: string;
  readonly step: string;
  readonly outcome: string;
}

/** Where the written workflow was unclear or missing a step on this run. */
export interface Friction {
  readonly at: string;
  readonly step: string;
  readonly edge: string;
  readonly fix: string;
}

export interface Notebook {
  /** The prototype artifact's link, once it exists (step 2). */
  readonly prototype: string | null;
  readonly log: readonly LogEntry[];
  readonly friction: readonly Friction[];
  /** The page's gaps.ts: what it does that SUI doesn't yet. Shown above the run log. */
  readonly gaps?: readonly Gap[];
}

type Embed = { render: (el: HTMLElement, call: unknown) => Promise<unknown> };
const host = (globalThis as { claude?: { use: (cap: "embed") => Promise<Embed | null> } }).claude;

const Live: Component<{ slug: string }> = (p) => {
  let el!: HTMLDivElement;
  onMount(async () => {
    const embed = await host?.use("embed");
    await embed?.render(el, { server: "Artifacts", tool: "render_artifact", input: { slug: p.slug } });
  });
  return (
    <div ref={el} id="prototype" title="prototype" class="nb-embed">
      <a href={p.slug}>Open the prototype</a>
    </div>
  );
};

const App: Component<Notebook> = (nb) => (
  <ScrollFillColumn>
    <TightStack>
      <SectionTitle>Prototype</SectionTitle>
      <Show when={nb.prototype} fallback={<TextBody>The prototype opens at step 2, once the framing is approved.</TextBody>}>
        {(slug) => <Live slug={slug()} />}
      </Show>
      <Show when={nb.gaps}>{(gaps) => <SuiGaps gaps={gaps()} />}</Show>
      <SectionTitle>Run log</SectionTitle>
      <BaseTable
        data={nb.log.map((e, i) => ({ id: String(i), ...e }))}
        columns={[
          { id: "start", header: "Start (PT)", accessor: "start", width: "150px" },
          { id: "end", header: "End", accessor: "end", width: "70px" },
          { id: "step", header: "Step", accessor: "step", width: "280px" },
          { id: "outcome", header: "Outcome", accessor: "outcome" },
        ]}
        striped
      />
      <SectionTitle>Gaps in the written workflow</SectionTitle>
      <BaseTable
        data={nb.friction.map((f, i) => ({ id: String(i), ...f }))}
        columns={[
          { id: "at", header: "At (PT)", accessor: "at", width: "80px" },
          { id: "step", header: "Step", accessor: "step", width: "90px" },
          { id: "edge", header: "What was unclear or missing", accessor: "edge" },
          { id: "fix", header: "Proposed fix", accessor: "fix" },
        ]}
        striped
      />
    </TightStack>
  </ScrollFillColumn>
);

export const renderNotebook = (nb: Notebook): void => {
  loadTheme("m3-light");
  render(() => <App {...nb} />, document.getElementById("root")!);
};
