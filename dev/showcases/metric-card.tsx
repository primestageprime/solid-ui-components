import type { Component } from "solid-js";
import { MetricCard, PressableMetricCard } from "../../src/components/DataDisplay";
import { Row } from "../../src/components/Layout/Row";

export const MetricCardShowcase: Component = () => {
  return (
    <div class="component-section">
      <h2>MetricCard — Composed (Depth 2)</h2>
      <p class="text-meta">
        Owns CSS (MetricCard.css); no library-component imports. Labeled value
        card with optional units and status color variants. When `units` is
        supplied the value uses the same monospace face as the sibling
        NumberWithUnits Primitive.
      </p>

      <h3>Color variants</h3>
      <Row gap="sm" wrap>
        <MetricCard label="Default" value={42} />
        <PressableMetricCard label="Runway goal" value="6 months" hint="Change the runway goal" onPress={() => {}} />
        <MetricCard label="Success" value={0} color="success" />
        <MetricCard label="Warning" value={3} color="warning" />
        <MetricCard label="Danger" value={12} color="danger" />
      </Row>

      <h3 class="showcase-heading-gap">With units</h3>
      <Row gap="sm" wrap>
        <MetricCard label="NOx Average" value={3.81} units="g/kWh" />
        <MetricCard label="ROG Average" value={1.24} units="g/kWh" />
        <MetricCard label="Duration" value="48h 12m" />
      </Row>

      <h3 class="showcase-heading-gap">Color + units</h3>
      <Row gap="sm" wrap>
        <MetricCard
          label="Compliant"
          value={0.42}
          units="ppm"
          color="success"
        />
        <MetricCard
          label="Over Limit"
          value={12.7}
          units="ppm"
          color="danger"
        />
      </Row>

      <h3 class="showcase-heading-gap">Size lg (headline figure)</h3>
      <Row gap="sm" wrap>
        <MetricCard label="Cash today" value="$412,380" size="lg" />
        <MetricCard label="Runway" value={14} units="months" size="lg" />
      </Row>

      <h3 class="showcase-heading-gap">Size xl (full screen: label and value)</h3>
      <Row gap="sm" wrap>
        <MetricCard label="Runway goal" value={18} units="months" size="xl" />
        <MetricCard label="Runway" value={14} units="months" size="xl" color="warning" />
      </Row>

      <h3 class="showcase-heading-gap">Dashboard row</h3>
      <Row gap="sm" wrap>
        <MetricCard label="Missing Metrics" value={3} color="warning" />
        <MetricCard label="Total Violations" value={7} color="danger" />
        <MetricCard label="Assets w/ Violations" value={0} color="success" />
      </Row>
    </div>
  );
};
