import { describe, expect, expectTypeOf, it } from "vitest";
import {
  type FormDraft,
  type FormField,
  type FormFields,
  type FormValues,
  type RawValue,
  problemOf,
  startOf,
  usableOf,
} from "./fields";

describe("problemOf", () => {
  const hours: FormField = { kind: "whole", label: "Hours", min: 1, max: 1_000 };
  const price: FormField = { kind: "money", label: "Price", min: 1, max: 250_000 };
  const share: FormField = { kind: "percent", label: "Share", min: 5, max: 100 };
  const text: FormField = { kind: "text", label: "Name" };
  const day: FormField = { kind: "date", label: "Day" };
  const pick: FormField = { kind: "pick", label: "Type", options: [{ id: "none", label: "None" }] };

  it.each<[FormField, RawValue, string | undefined]>([
    [hours, undefined, "Type a number."],
    [hours, 2.5, "Type a whole number."],
    [hours, 0, "Type 1 or more."],
    [hours, 1_001, "Type 1,000 or less."],
    [hours, 1_000, undefined],
    [price, undefined, "Type an amount."],
    [price, 0, "Type an amount above $0.00."],
    [price, 250_001, "Type $2,500.00 or less."],
    [{ ...price, min: 500 }, 499, "Type $5.00 or more."],
    [{ kind: "money", label: "Change" }, -100, undefined],
    [share, 4, "Type 5% or more."],
    [share, 12.5, undefined],
    [text, "  ", "Fill this in."],
    [text, "a", undefined],
    [day, "", "Pick a day."],
    [day, "2026-12-22", undefined],
    [pick, "gone", "Pick one."],
    [pick, "none", undefined],
  ])("%o with %o: %s", (field, raw, words) => {
    expect(problemOf(field, raw)).toBe(words);
  });

  it("starts a menu on nothing, unless a start is given", () => {
    expect(startOf(pick)).toBeUndefined();
    expect(startOf({ ...pick, start: "none" })).toBe("none");
    expect(problemOf(pick, startOf(pick))).toBe("Pick one.");
  });

  it("gives trimmed text, and no value while there is a problem", () => {
    expect(usableOf(text, "  Harbor ")).toBe("Harbor");
    expect(usableOf(hours, 0)).toBeUndefined();
  });
});

describe("the inferred answer", () => {
  const FIELDS = {
    name: { kind: "text", label: "Name" },
    fee: { kind: "money", label: "Fee" },
    day: { kind: "date", label: "Day" },
    status: {
      kind: "choice",
      label: "Status",
      options: [
        { id: "won", label: "Won" },
        { id: "open", label: "Open" },
      ],
      start: "won",
    },
  } as const satisfies FormFields;

  it("has a value of the field's own type for every key", () => {
    expectTypeOf<FormValues<typeof FIELDS>>().toEqualTypeOf<{
      readonly name: string;
      readonly fee: number;
      readonly day: string;
      readonly status: "won" | "open";
    }>();
    expectTypeOf<FormDraft<typeof FIELDS>["fee"]>().toEqualTypeOf<number | undefined>();
  });
});
