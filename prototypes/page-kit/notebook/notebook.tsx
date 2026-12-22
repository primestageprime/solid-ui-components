// The trial notebook: the prototype embedded live, then the run log and the
// friction list. Built from the same source folder as the prototype.
import { type Component, Show, onMount } from "solid-js";
import { render } from "solid-js/web";
import { BaseTable, ScrollFillColumn, SectionTitle, TextBody, TightStack, loadTheme } from "../../../src/index";
import { LOG } from "../log";
import "./notebook.css";
import { FRICTION } from "../friction";

loadTheme("m3-light");

/** The prototype's link. */
// The prototype artifact's link, once it exists (step 2).
const PROTOTYPE: string | null = null;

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

const App: Component = () => (
  <ScrollFillColumn>
    <TightStack>
      <SectionTitle>Prototype</SectionTitle>
      <Show when={PROTOTYPE} fallback={<TextBody>The prototype opens at step 2, once the framing is approved.</TextBody>}>
        {(slug) => <Live slug={slug()} />}
      </Show>
      <SectionTitle>Run log</SectionTitle>
      <BaseTable
        data={LOG.map((e, i) => ({ id: String(i), ...e }))}
        columns={[
          { id: "start", header: "Start (PT)", accessor: "start", width: "90px" },
          { id: "end", header: "End", accessor: "end", width: "70px" },
          { id: "step", header: "Step", accessor: "step", width: "280px" },
          { id: "outcome", header: "Outcome", accessor: "outcome" },
        ]}
        striped
      />
      <SectionTitle>Gaps in the written workflow</SectionTitle>
      <BaseTable
        data={FRICTION.map((f, i) => ({ id: String(i), ...f }))}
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

render(() => <App />, document.getElementById("root")!);
