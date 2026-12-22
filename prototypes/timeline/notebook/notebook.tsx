// The trial notebook: the prototype embedded live, then the run log and the
// friction list. Built from the same source folder as the prototype.
import { type Component, onMount } from "solid-js";
import { render } from "solid-js/web";
import { BaseTable, ScrollFillColumn, SectionTitle, TightStack, loadTheme } from "../../../src/index";
import { LOG } from "../log";
import "./notebook.css";
import { FRICTION } from "../friction";

loadTheme("m3-light");

// The published prototype this notebook embeds: set it to your own artifact link.
const PROTOTYPE = "https://claude.ai/artifact/NPQHzj2X6MjSJVVnhJ6PkS";

type Embed = { render: (el: HTMLElement, call: unknown) => Promise<unknown> };
declare const claude: { use: (cap: "embed") => Promise<Embed | null> } | undefined;

const Live: Component = () => {
  let el!: HTMLDivElement;
  onMount(async () => {
    const embed = await claude?.use("embed");
    await embed?.render(el, { server: "Artifacts", tool: "render_artifact", input: { slug: PROTOTYPE } });
  });
  return (
    <div ref={el} id="prototype" title="Timeline prototype" class="nb-embed">
      <a href={PROTOTYPE}>Open the Timeline prototype</a>
    </div>
  );
};

const App: Component = () => (
  <ScrollFillColumn>
    <TightStack>
      <SectionTitle>Timeline prototype (live)</SectionTitle>
      <Live />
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
      <SectionTitle>Friction</SectionTitle>
      <BaseTable
        data={FRICTION.map((f, i) => ({ id: String(i), ...f }))}
        columns={[
          { id: "at", header: "At (PT)", accessor: "at", width: "80px" },
          { id: "step", header: "Step", accessor: "step", width: "90px" },
          { id: "edge", header: "Sharp edge", accessor: "edge" },
          { id: "fix", header: "Fix", accessor: "fix" },
        ]}
        striped
      />
    </TightStack>
  </ScrollFillColumn>
);

render(() => <App />, document.getElementById("root")!);
