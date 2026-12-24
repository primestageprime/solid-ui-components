import { render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { NotedCard } from "./NotedCard";

describe("NotedCard", () => {
  it("shows the title, the note and then the content", () => {
    const { container } = render(() => (
      <NotedCard title="Value" note="dollars per day">
        <p>chart</p>
      </NotedCard>
    ));
    expect(container.textContent).toBe("Valuedollars per daychart");
  });
});
