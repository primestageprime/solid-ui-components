// SliderBeside curried variants — Depth 2 (zero CSS).
import type { Component } from "solid-js";
import { type SliderBesideDataProps, createSliderBeside } from "./SliderBeside";

/** A percent from 0 to 100, by 5. */
export const PercentSliderBeside: Component<SliderBesideDataProps> =
  createSliderBeside({ domain: [0, 100], step: 5 });
