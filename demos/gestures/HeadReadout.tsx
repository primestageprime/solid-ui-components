import { createSignal, onCleanup } from "../../src/internal/solid-compat";
import { BaseTable } from "../../src/components/Table";
import { describeHead, type GestureMode, type Head } from "../../src/gestures";

type Words = ReturnType<typeof describeHead>;

/** Where the head is and which way it faces, in words, under the camera. */
export function HeadReadout(props: { gestures: GestureMode }) {
  const [head, setHead] = createSignal<Head | null>(null);
  onCleanup(props.gestures.watch((frame) => setHead(frame.head ?? null)));
  const rows = (): Words[] => {
    const seen = head();
    return seen ? [describeHead(seen)] : [];
  };
  return (
    <BaseTable
      data={rows()}
      firstColumn="label"
      emptyMessage="No head in view"
      columns={[
        { id: "turn", header: "Turn", accessor: "turn" },
        { id: "tilt", header: "Tilt", accessor: "tilt" },
        { id: "nod", header: "Up or down", accessor: "nod" },
        { id: "at", header: "Position", accessor: "at" },
        { id: "size", header: "Eyes apart", accessor: "size" },
      ]}
    />
  );
}
