import { createSignal } from "../../src/internal/solid-compat";
import { BurndownChart } from "../../src/components/BurndownChart";
import { SmallButton } from "../../src/components/Button";
import { TimeDirectionDefault } from "../../src/components/TimeDirectionDefault";

const BARS = ["Mon", "Tue", "Wed", "Thu", "Fri"].map((label, day) => ({
  label,
  planned_complete: day * 5,
  planned_incomplete: 30 - day * 5,
  unplanned_complete: day,
  unplanned_incomplete: 1,
}));

export function TimeDirectionDefaultShowcase() {
  const [direction, setDirection] = createSignal<"right" | "down">("down");
  return (
    <div class="component-section">
      <h2>TimeDirectionDefault</h2>
      <p class="text-meta">
        Draws nothing itself. The first chart takes its direction from it; the
        second asks for left to right and keeps it.
      </p>
      <SmallButton
        onClick={() => setDirection((d) => (d === "down" ? "right" : "down"))}
      >
        Turn time
      </SmallButton>
      <TimeDirectionDefault direction={direction()}>
        <div class="example-group">
          <h3>Follows the default</h3>
          <BurndownChart bars={BARS} />
        </div>
        <div class="example-group">
          <h3>Asks for its own</h3>
          <BurndownChart bars={BARS} direction="right" />
        </div>
      </TimeDirectionDefault>
    </div>
  );
}
