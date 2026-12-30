import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { type Phrase, PhraseText, named, phrase, phraseList, plainWords } from ".";

afterEach(cleanup);
const [ann, bob, raise] = [named("Ann"), named("Bob"), named("Raise: starts")];
const drawn = (of: Phrase) => {
  const { container } = render(() => <PhraseText of={of} />);
  return { text: container.textContent, names: [...container.querySelectorAll(".sui-phrase-name")].map((el) => el.textContent) };
};

describe("PhraseText", () => {
  it("marks the names, and only the names", () => {
    expect(drawn(phrase`${raise} needs ${phraseList([ann, bob])}.`)).toEqual({
      text: "Raise: starts needs Ann and Bob.",
      names: ["Raise: starts", "Ann", "Bob"],
    });
    expect(drawn("Raise needs Ann.")).toEqual({ text: "Raise needs Ann.", names: [] });
    expect(drawn(ann)).toEqual({ text: "Ann", names: ["Ann"] });
  });
});

describe("a phrase as words", () => {
  it("lists none, one, two and three", () => {
    expect([[], [ann], [ann, bob], [ann, bob, "2 more"]].map((items) => plainWords(phraseList(items)))).toEqual([
      "",
      "Ann",
      "Ann and Bob",
      "Ann, Bob, and 2 more",
    ]);
  });
  it("puts a phrase in a phrase", () => {
    const inner = phrase`${bob}'s raise`;
    expect(phrase`Add ${inner}?`).toEqual(["Add ", bob, "'s raise", "?"]);
  });
});
