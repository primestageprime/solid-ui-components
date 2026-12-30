// ============================================
// ProjectionBench — Composite (Depth 2)
// Tags: shows:panel, does:layout, does:scroll, data:list, role:container
// Composes Layout and ThreePanelLayout. Zero CSS.
//
// The bench of a step that makes projections: the groups on the left (240px),
// the open group in the middle, its payments on the right (300px). Each panel
// scrolls on its own. The bench is as tall as the window under a top bar and a
// step bar, and never less than 480px.
//
// The parts of the middle panel stand in a BenchColumn. For a list and what it
// opens use ListDetailPanes.
// ============================================
import type { Component } from "solid-js";
import type { JSX } from "@solidjs/web";
import { NarrowStack } from "../Layout";
import { createThreePanelLayout } from "../ThreePanelLayout";

const Bench = createThreePanelLayout({
  leftPanelWidth: "240px",
  rightPanelWidth: "300px",
  height: "max(480px, calc(100vh - 220px))",
  asideMaxHeight: "none",
});

export interface ProjectionBenchProps {
  groups: JSX.Element;
  /** The open group: a BenchColumn. */
  children: JSX.Element;
  payments: JSX.Element;
}

export const ProjectionBench: Component<ProjectionBenchProps> = (props) => (
  <Bench
    leftPanel={props.groups}
    centerPanel={props.children}
    rightPanel={props.payments}
  />
);

/** The parts of the open group, one under the other. */
export const BenchColumn: Component<{ children: JSX.Element }> = (props) => (
  <NarrowStack>{props.children}</NarrowStack>
);
