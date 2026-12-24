// Made-up data for the DatedChoiceCards showcase.
import type {
  ChoiceStart,
  DatedChoice,
  DatedChoiceCard,
  NonEmptyList,
} from "../../src/components/DatedChoiceCards";

const on = (day: string): ChoiceStart => ({ kind: "day", day });
const choice = (
  id: string,
  name: string,
  effect: string,
  excludes: readonly string[] = [],
  notes: readonly string[] = [],
): DatedChoice => ({
  id,
  name,
  excludes,
  notes,
  // What comes from the dealer has nothing here to edit it with.
  editable: !notes.includes("Dealer"),
  effect: { kind: "known", text: effect },
});

export const CARDS: readonly DatedChoiceCard[] = [
  {
    id: "alex",
    name: "Alex Reed",
    starts: [
      {
        start: on("2027-01-01"),
        choices: [
          choice("alex-150", "$150,000 a year", "-$1.2K/mo", ["alex-160"]),
          // Out of place: the ones that exclude each other are drawn together.
          choice("alex-four", "Four days a week", "+$2.4K/mo", ["alex-three"]),
          choice("alex-160", "$160,000 a year", "-$2.1K/mo"),
          choice("alex-three", "Three days a week", "+$4.8K/mo"),
          choice("alex-laptop", "New laptop", "-$2K once"),
        ],
      },
      {
        start: { kind: "words", label: "When cash reaches $50k" },
        choices: [choice("alex-desk", "A desk of their own", "-$300/mo")],
      },
    ],
  },
  {
    id: "delivery",
    name: "Delivery",
    starts: [
      {
        start: on("2027-03-01"),
        // From several places, so each one says where it comes from.
        // The van excludes the courier and the rental. Those two go together.
        choices: [
          choice("courier", "Courier for small orders", "-$400/mo", [], ["Typed in"]),
          choice("rental", "Rent a truck for big orders", "-$900/mo", [], ["Typed in"]),
          choice("van", "Buy a van for all orders", "-$38K once", ["courier", "rental"], ["Dealer", "from 2027-03-01"]),
        ],
      },
    ],
  },
  {
    id: "office",
    name: "Office",
    starts: [
      {
        start: { kind: "words", label: "No start day" },
        // On another card than the desk that it excludes.
        choices: [choice("office-close", "Everyone works from home", "+$3.5K/mo", ["alex-desk"])],
      },
    ],
  },
  {
    id: "seats",
    name: "Seat price",
    starts: [
      {
        start: { kind: "words", label: "Always" },
        choices: [choice("seat-27", "$27 a seat", "+$1.1K/mo")],
      },
    ],
  },
];

const withEach = (
  cards: readonly DatedChoiceCard[],
  change: (choice: DatedChoice) => DatedChoice,
): readonly DatedChoiceCard[] =>
  cards.map((card) => ({
    ...card,
    starts: card.starts.map((at) => ({
      ...at,
      choices: at.choices.map(change) as unknown as NonEmptyList<DatedChoice>,
    })) as unknown as DatedChoiceCard["starts"],
  }));

export const withoutEffect = (cards: readonly DatedChoiceCard[]) =>
  withEach(cards, ({ effect: _, ...rest }) => rest);
export const workingOut = (cards: readonly DatedChoiceCard[]) =>
  withEach(cards, (each) => ({ ...each, effect: { kind: "working out" } }));
export const withDrag = (
  cards: readonly DatedChoiceCard[],
  drag: (choice: DatedChoice) => DatedChoice["drag"],
) => withEach(cards, (each) => ({ ...each, drag: drag(each) }));

/** Without the choices that `isGone` picks. An empty start or card goes too. */
export const without = (
  cards: readonly DatedChoiceCard[],
  isGone: (choice: DatedChoice, card: DatedChoiceCard) => boolean,
): readonly DatedChoiceCard[] =>
  cards.flatMap((card) => {
    const starts = card.starts.flatMap((at) => {
      const [first, ...rest] = at.choices.filter((c) => !isGone(c, card));
      return first ? [{ ...at, choices: [first, ...rest] as const }] : [];
    });
    const [first, ...rest] = starts;
    return first ? [{ ...card, starts: [first, ...rest] as const }] : [];
  });

const MONTHS = ["2027-01-01", "2027-04-01", "2027-07-01", "2027-10-01"];
const RAISES = [2, 3, 4];
/** One card with 24 choices: in each quarter three prices to pick from, and
 *  three things that stand on their own. */
const [firstQuarter, ...otherQuarters] = MONTHS.map((day, q) => {
  const id = (n: number) => `price-${q}-${n}`;
  const prices = RAISES.map((n) =>
    choice(id(n), `$${25 + q * 2 + n} a seat`, `+$${n + q}K/mo`, RAISES.filter((m) => m !== n).map(id)),
  );
  const extras = ["Print a new catalogue", "Run an advert in the town paper", "Open on Sundays"].map(
    (name, i) => choice(`extra-${q}-${i}`, name, `-$${i + 1}K once`),
  );
  return {
    start: on(day),
    choices: [...prices, ...extras] as unknown as NonEmptyList<DatedChoice>,
  };
});
export const LONG: readonly DatedChoiceCard[] = [
  { id: "shop", name: "Shop", starts: [firstQuarter, ...otherQuarters] },
  CARDS[1],
  CARDS[3],
];
