// The words the chart says to people, as one object. A page passes `labels`
// for the words that are its own; the rest stay as they stand here.

export type SeasonNames = readonly [
  winter: string,
  spring: string,
  summer: string,
  fall: string,
];

export interface ProfitLossChartLabels {
  /** What the chart is and how to use it, for a screen reader. */
  readonly chart: string;
  readonly revenue: string;
  readonly expense: string;
  readonly net: string;
  readonly profit: string;
  readonly loss: string;
  /** Follows a category's name in the readout: "Roofs average". */
  readonly average: string;
  /** Before an average's figure on the plot: "avg $19.6k/mo". */
  readonly averageShort: string;
  readonly perMonth: string;
  /** The readout's note for a month a category is switched off in. */
  readonly off: string;
  /** A pin's name: "Segment 2 starts Mar 2027". */
  readonly pin: (place: number, month: string) => string;
  /** Follows the pin's name, for a screen reader: how to move it. */
  readonly movePin: string;
  readonly seasons: SeasonNames;
  /** The months, January first: "Mar" in "Mar 2027". */
  readonly months: readonly string[];
}

export const ENGLISH: ProfitLossChartLabels = {
  chart:
    "Each month's revenue, expense and profit or loss by category. Click to start a segment at a month; drag a pin, or focus it and press the arrow keys, to move it.",
  revenue: "Revenue",
  expense: "Expense",
  net: "Net",
  profit: "Profit",
  loss: "Loss",
  average: "average",
  averageShort: "avg",
  perMonth: "/mo",
  off: "Off this month",
  pin: (place, month) => `Segment ${place} starts ${month}`,
  movePin: "Drag it, or use the left and right arrow keys, to move it a month.",
  seasons: ["Winter", "Spring", "Summer", "Fall"],
  months: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
};

/** "Feb 2027", from `YYYY-MM`. */
export const monthNameOf = (
  ym: string,
  words: Pick<ProfitLossChartLabels, "months"> = ENGLISH,
): string =>
  `${words.months[Number(ym.slice(5, 7)) - 1] ?? ym} ${ym.slice(0, 4)}`;
