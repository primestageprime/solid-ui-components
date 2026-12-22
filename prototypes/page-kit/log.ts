// The run log: when each step started and how it ended. Times are Pacific.
export interface LogEntry {
  readonly start: string;
  readonly end: string;
  readonly step: string;
  readonly outcome: string;
}

export const LOG: readonly LogEntry[] = [
  // { start: "HH:MM", end: "HH:MM", step: "0. Start", outcome: "..." },
];
