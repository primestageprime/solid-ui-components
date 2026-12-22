// Where the written workflow was unclear or missing a step on this run.
export interface Friction {
  readonly at: string;
  readonly step: string;
  readonly edge: string;
  readonly fix: string;
}

export const FRICTION: readonly Friction[] = [
  // { at: "HH:MM", step: "Frame", edge: "what was hard", fix: "what fixes it" },
];
