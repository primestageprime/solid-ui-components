import { For, type Component } from "solid-js";
import { Icon, type IconName, ICON_GROUPS } from "../../src/components/Icon";
import { ClusterRow, WrappedClusterRow } from "../../src/components/Layout";

export const IconShowcase: Component = () => {
  const groupLabels: Record<keyof typeof ICON_GROUPS, string> = {
    status: "Status",
    navigation: "Navigation",
    data: "Data & Charts",
    time: "Time",
    actions: "Actions",
    ui: "UI",
    auth: "Auth",
    marks: "Marks",
    cache: "Cache",
  };

  return (
    <div class="component-section">
      <h2>Icon — Primitive (Depth 0)</h2>
      <p class="text-meta">
        Owns CSS (Icon.css), no component imports. SVG icon set with
        outline/solid variants, 5 sizes.
      </p>

      <For
        each={
          Object.entries(ICON_GROUPS) as [
            keyof typeof ICON_GROUPS,
            readonly IconName[],
          ][]
        }
      >
        {([groupKey, icons]) => (
          <div class="example-group">
            <h3>{groupLabels[groupKey]}</h3>
            <WrappedClusterRow class="example-row">
              <For each={icons as IconName[]}>
                {(name) => (
                  <div class="icon-item">
                    <Icon name={name} size="lg" />
                    <span class="icon-label">{name}</span>
                  </div>
                )}
              </For>
            </WrappedClusterRow>
          </div>
        )}
      </For>

      <div class="example-group">
        <h3>Sizes</h3>
        <ClusterRow class="example-row">
          <div class="icon-item">
            <Icon name="check" size="xs" />
            <span class="icon-label">xs</span>
          </div>
          <div class="icon-item">
            <Icon name="check" size="sm" />
            <span class="icon-label">sm</span>
          </div>
          <div class="icon-item">
            <Icon name="check" size="md" />
            <span class="icon-label">md</span>
          </div>
          <div class="icon-item">
            <Icon name="check" size="lg" />
            <span class="icon-label">lg</span>
          </div>
          <div class="icon-item">
            <Icon name="check" size="xl" />
            <span class="icon-label">xl</span>
          </div>
        </ClusterRow>
      </div>

      <div class="example-group">
        <h3>Spinner Animation</h3>
        <ClusterRow class="example-row">
          <Icon name="spinner" size="sm" />
          <Icon name="spinner" size="md" />
          <Icon name="spinner" size="lg" />
          <Icon name="spinner" size="xl" />
        </ClusterRow>
      </div>
    </div>
  );
};
