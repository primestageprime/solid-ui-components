// The data of the dated option cards bench: what a card can hold, and made-up
// samples. A card with no options, and a start with none, can't be written.
import type {
  DatedChoice,
  DatedChoiceCard,
} from "../../../src/components/DatedChoiceCards";

type NonEmpty<T> = readonly [T, ...T[]];
type Day = `${number}-${number}-${number}`;

export interface DatedOption {
  readonly id: string;
  /** What it sets, in words of its thing: "pay". */
  readonly control: string;
  /** What it sets it to: "$150,000 a year". */
  readonly value: string;
}
/** When an option starts. Some have no day, and that is not a day. */
type Start =
  | { readonly kind: "day"; readonly day: Day }
  | { readonly kind: "no day" };
/** A start, and what can start then. There is always something. */
export interface OptionStart {
  readonly start: Start;
  readonly options: NonEmpty<DatedOption>;
}
/** One thing that has options, such as a person. It always has one. */
export interface OptionSubject {
  readonly id: string;
  readonly name: string;
  readonly starts: NonEmpty<OptionStart>;
}

const nonEmpty = <T>(items: readonly T[]): NonEmpty<T> | undefined =>
  items.length > 0 ? (items as NonEmpty<T>) : undefined;

/** Without one option. A day or a thing that has no option left goes too. */
export const without = (
  subjects: readonly OptionSubject[],
  id: string,
): readonly OptionSubject[] =>
  subjects.flatMap((subject) => {
    const starts = nonEmpty(
      subject.starts.flatMap((at) => {
        const options = nonEmpty(at.options.filter((o) => o.id !== id));
        return options ? [{ ...at, options }] : [];
      }),
    );
    return starts ? [{ ...subject, starts }] : [];
  });

export const idsOf = (subject: OptionSubject): readonly string[] =>
  subject.starts.flatMap((at) => at.options.map((o) => o.id));

export const headingOf = (start: Start): string =>
  start.kind === "day" ? start.day : "No start day";
export const whatOf = (option: DatedOption, { start }: OptionStart): string =>
  start.kind === "day"
    ? `${option.value} from ${start.day}`
    : `${option.value}, no start day`;

/** Two options of one start replace each other when they set one control. No
 *  day is a start too. */
const replaceEachOther = (a: DatedOption, b: DatedOption): boolean =>
  a.id !== b.id && a.control === b.control;

/** The option that is in and can't stay beside this one. */
export const clashWith = (
  option: DatedOption,
  at: OptionStart,
  members: ReadonlySet<string>,
): DatedOption | undefined =>
  at.options.find((o) => replaceEachOther(o, option) && members.has(o.id));

/** The options as DatedChoiceCards takes them. The bench has the rule of what
 *  excludes what, as the app's engine does. */
const choiceOf = (option: DatedOption, at: OptionStart): DatedChoice => ({
  id: option.id,
  name: option.value,
  excludes: at.options
    .filter((o) => replaceEachOther(o, option))
    .map((o) => o.id),
  editable: true,
});
const mapped = <A, B>(
  [first, ...rest]: NonEmpty<A>,
  change: (a: A) => B,
): NonEmpty<B> => [change(first), ...rest.map(change)];
export const cardOf = (subject: OptionSubject): DatedChoiceCard => ({
  id: subject.id,
  name: subject.name,
  starts: mapped(subject.starts, (at) => ({
    start:
      at.start.kind === "day"
        ? at.start
        : { kind: "words", label: "No start day" },
    choices: mapped(at.options, (option) => choiceOf(option, at)),
  })),
});

/** Where an option is, by its id. */
export const placeOf = (subjects: readonly OptionSubject[], id: string) =>
  subjects
    .flatMap((subject) =>
      subject.starts.flatMap((at) =>
        at.options.map((option) => ({ subject, at, option })),
      ),
    )
    .find(({ option }) => option.id === id);

export interface Scenario {
  readonly id: string;
  readonly name: string;
  readonly members: ReadonlySet<string>;
}
export const SCENARIOS: readonly Scenario[] = [
  {
    id: "growth",
    name: "Growth plan",
    members: new Set([
      "alex-150",
      "alex-165",
      "van-rent",
      "seat-26",
      "seat-27",
      "office-room",
    ]),
  },
  {
    id: "lean",
    name: "Lean plan",
    members: new Set(["sam-90", "van-buy", "seat-24", "seat-30"]),
  },
];
/** Which scenario is open. With none open, there are no members to read. */
export type Open =
  | { readonly kind: "none" }
  | { readonly kind: "open"; readonly id: string };
export const NONE_OPEN = "none";

const on = (day: Day): Start => ({ kind: "day", day });

export const SUBJECTS: readonly OptionSubject[] = [
  {
    id: "alex",
    name: "Alex Reed",
    starts: [
      {
        start: on("2027-01-01"),
        options: [
          { id: "alex-150", control: "pay", value: "$150,000 a year" },
          { id: "alex-160", control: "pay", value: "$160,000 a year" },
          // Another control on the same day: it goes in beside a pay.
          { id: "alex-days", control: "days", value: "Four days a week" },
          { id: "alex-three", control: "days", value: "Three days a week" },
          // The only one of its control: nothing replaces it.
          { id: "alex-laptop", control: "laptop", value: "New laptop" },
        ],
      },
      {
        start: on("2027-04-01"),
        options: [{ id: "alex-165", control: "pay", value: "$165,000 a year" }],
      },
    ],
  },
  {
    id: "sam",
    name: "Sam Field",
    starts: [
      {
        start: on("2027-02-15"),
        options: [{ id: "sam-90", control: "pay", value: "$90,000 a year" }],
      },
    ],
  },
  {
    id: "long",
    name: "Weekend delivery van with a refrigerated trailer",
    starts: [
      {
        start: on("2027-03-01"),
        options: [
          {
            id: "van-rent",
            control: "way to pay",
            value: "Rent it for $1,200 a month",
          },
        ],
      },
      {
        start: on("2027-06-01"),
        options: [
          { id: "van-buy", control: "way to pay", value: "Buy it for $38,000" },
        ],
      },
    ],
  },
  {
    id: "seats",
    name: "Seat price",
    starts: [
      {
        start: on("2027-01-01"),
        options: [
          { id: "seat-24", control: "price", value: "$24 a seat" },
          { id: "seat-26", control: "price", value: "$26 a seat" },
          { id: "seat-29", control: "price", value: "$29 a seat" },
        ],
      },
      {
        start: on("2027-04-01"),
        options: [{ id: "seat-27", control: "price", value: "$27 a seat" }],
      },
      {
        start: on("2027-07-01"),
        options: [
          { id: "seat-30", control: "price", value: "$30 a seat" },
          { id: "seat-32", control: "price", value: "$32 a seat" },
        ],
      },
      {
        start: on("2027-10-01"),
        options: [{ id: "seat-34", control: "price", value: "$34 a seat" }],
      },
    ],
  },
  {
    id: "office",
    name: "Office",
    starts: [
      {
        start: { kind: "no day" },
        options: [
          {
            id: "office-room",
            control: "spare room",
            value: "Rent out the spare room",
          },
          {
            id: "office-store",
            control: "spare room",
            value: "Store tools in the spare room",
          },
          { id: "office-phone", control: "phone", value: "Cheaper phone plan" },
        ],
      },
    ],
  },
];
