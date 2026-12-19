// Generated Variants — a waiting room for curried variants created via
// `npm run new:variant`, so each one has a dev/ reference the moment it is
// born (componentsWithoutShowcase is ratcheted at 0). Promote a variant into
// its Primitive's own showcase by hand once its API has settled — this file
// is not a destination.
import { type Component } from "solid-js";
import { Sparkline } from "../../src/components/Sparkline";
import { TightStack } from "../../src/components/Layout";
import { SectionTitle, MutedBody, TextLabel, TextValue } from "../../src/components/Text";
// GENERATED IMPORTS — npm run new:variant appends below this line.
import { FieldWrapRow } from "../../src/components/Layout";
import { MonthHeatGrid } from "../../src/components/MonthDayGrid";
import { FieldHeightGhostButton } from "../../src/components/Button";
import { EndClusterRow } from "../../src/components/Layout";
import { SplitCard } from "../../src/components/Surface";

export const GeneratedVariantsShowcase: Component = () => (
  <div class="component-section component-section--full">
    <SectionTitle>SplitCard — Surface variant</SectionTitle>
    <MutedBody>
      A card whose body and aside sit side by side, centred: a scenario's words
      on the left, its picture on the right.
    </MutedBody>
    {/* GENERATED DEMOS — npm run new:variant appends below this line. */}
    <FieldWrapRow>FieldWrapRow</FieldWrapRow>
    <MonthHeatGrid
      month="2026-11"
      days={{
        "2026-11-03": { fill: 0.2 },
        "2026-11-10": { fill: 0.6 },
        "2026-11-17": { fill: 1 },
      }}
    />
    <FieldHeightGhostButton>FieldHeightGhostButton</FieldHeightGhostButton>
    <EndClusterRow>EndClusterRow</EndClusterRow>
    <SplitCard>
      <TightStack>
        <TextLabel>Baseline</TextLabel>
        <TextValue>Oct 8, 2027 · $379,305</TextValue>
        <MutedBody>lowest $121k on Oct 16, 2026</MutedBody>
      </TightStack>
      <Sparkline values={[125, 140, 160, 175, 200, 230, 260, 300, 340, 379]} floor={0} goal={300} endDot width={200} height={56} />
    </SplitCard>
  </div>
);
