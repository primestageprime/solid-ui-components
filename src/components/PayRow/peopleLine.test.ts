import { describe, expect, it } from "vitest";
import { peopleShown, shortNames, textOf } from "./peopleLine";

const wide = (text: string): number => text.length;
const peopleLine = (...of: Parameters<typeof peopleShown>): string => textOf(peopleShown(...of));
const crew = ["Bob Ruiz", "Cal Meyer", "Dee Park"];

describe("peopleLine", () => {
  it("shows one name in full, and the first names of more", () => {
    expect(peopleLine(["Peter Lindqvist"], 1, 99, wide)).toBe("Peter Lindqvist");
    expect(peopleLine(crew, 3, 99, wide)).toBe("Bob, Cal, Dee");
  });
  it("counts each head that is not shown, with a name or not", () => {
    expect(peopleLine(crew, 5, 99, wide)).toBe("Bob, Cal, Dee +2");
    expect(peopleLine(crew, 5, 12, wide)).toBe("Bob, Cal +3");
  });
  it("shows at least one name", () => {
    expect(peopleLine(crew, 3, 1, wide)).toBe("Bob +2");
  });
  it("tells two people with one first name apart", () => {
    expect(shortNames(["Bob Ruiz", "Bob Meyer", "Dee Park"])).toEqual(["Bob R.", "Bob M.", "Dee"]);
  });
});
