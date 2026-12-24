import { render, screen } from "@solidjs/testing-library";
import { describe, it } from "vitest";
import { DatedChoiceCards } from "./DatedChoiceCards";

describe("DatedChoiceCards", () => {
  it("names each card", () => {
    render(() => (
      <DatedChoiceCards
        cards={[
          {
            id: "a",
            name: "Alex Reed",
            starts: [
              {
                start: { kind: "words", label: "Always" },
                choices: [{ id: "a1", name: "New laptop", excludes: [] }],
              },
            ],
          },
        ]}
        target={{ kind: "closed", hint: "Open a scenario first" }}
        onPress={() => {}}
        onEdit={() => {}}
        onDelete={() => {}}
        onDeleteAll={() => {}}
      />
    ));
    screen.getByText("Alex Reed");
  });
});
