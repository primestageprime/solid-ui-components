// The page scripts/table-window-bench.mjs measures: one table of ?n= rows,
// scrolled by its own box (?mode=box), by a filled parent (fill) or by the page.
import { createSignal } from "solid-js";
import { render } from "solid-js/web";
import { BaseTable } from "sui-src/components/Table/BaseTable";
import "sui-src/themes/_baseline.css";
import "sui-src/themes/hud.css";

const params = new URLSearchParams(location.search);
const mode = params.get("mode") ?? "box";
const n = Number(params.get("n") ?? 10_000);

const row = (i: number, value = (i * 37) % 1000) => ({
  id: `r${i}`,
  sensor: `Sensor ${(i % 40) + 1}`,
  value,
  note: i % 7 === 0 ? "Recalibrated after the night shift reported a drift against the reference probe, then checked again at noon" : "Nominal",
});
type Reading = ReturnType<typeof row>;

const columns = [
  { id: "id", header: "Reading", accessor: "id" as const },
  { id: "sensor", header: "Sensor", accessor: "sensor" as const },
  { id: "value", header: "Value", accessor: "value" as const, sortable: true, align: "right" as const },
  { id: "note", header: "Note", accessor: "note" as const },
  // One cell, mid-table, is far wider than any other: the column grows for it.
  { id: "code", header: "Code", accessor: (r: Reading) => <span style={{ "white-space": "nowrap" }}>{r.id === "r5000" ? "CALIBRATION-HOLD-NORTH-EAST" : "OK"}</span> },
  { id: "open", header: "", accessor: (r: Reading) => <button type="button">Open {r.id}</button> },
];

const [data, setData] = createSignal(Array.from({ length: n }, (_, i) => row(i)));
const [selected, setSelected] = createSignal<string | null>(null);
(window as unknown as { __updateOne: (id: number) => void }).__updateOne = (i) =>
  setData((rows) => rows.with(i, row(i, -1)));

const table = () => (
  <BaseTable<Reading>
    data={data()}
    columns={columns}
    striped
    compact
    firstColumn="label"
    maxHeight={mode === "box" ? "600px" : undefined}
    fill={mode === "fill"}
    selectedId={selected()}
    onSelect={setSelected}
  />
);

const started = performance.now();
render(
  () => (mode === "fill" ? <div style={{ height: "600px" }}>{table()}</div> : table()),
  document.getElementById("root") as HTMLElement,
);
requestAnimationFrame(() =>
  setTimeout(() => {
    (window as unknown as { __mountMs: number }).__mountMs = performance.now() - started;
  }, 0),
);
