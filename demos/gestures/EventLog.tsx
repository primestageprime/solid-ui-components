import { createSignal, onCleanup } from "../../src/internal/solid-compat";
import { BaseTable } from "../../src/components/Table";

export interface LoggedGesture {
  id: number;
  /** Epoch milliseconds. */
  at: number;
  gesture: string;
}

const STAMP = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "medium" });
const UNITS: [string, number][] = [["day", 86_400_000], ["hour", 3_600_000], ["minute", 60_000]];

/** "right now" for the first minute, then "1 minute ago", "2 hours ago" and so on. */
export function howLongAgo(ms: number): string {
  for (const [unit, size] of UNITS) {
    const n = Math.floor(ms / size);
    if (n >= 1) return `${n} ${unit}${n === 1 ? "" : "s"} ago`;
  }
  return "right now";
}

/** Recognized gestures, newest first. */
export function EventLog(props: { events: LoggedGesture[] }) {
  const [now, setNow] = createSignal(Date.now());
  const timer = setInterval(() => setNow(Date.now()), 1000);
  onCleanup(() => clearInterval(timer));
  return (
    <BaseTable
      data={props.events}
      firstColumn="label"
      emptyMessage="No gestures yet"
      columns={[
        { id: "at", header: "Date and time", accessor: (e) => STAMP.format(e.at) },
        { id: "ago", header: "How long ago", accessor: (e) => <>{howLongAgo(now() - e.at)}</> },
        { id: "gesture", header: "Gesture", accessor: "gesture" },
      ]}
    />
  );
}
