import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { afterEach, expect, it, vi } from "vitest";
import { DescribedChoiceCard, DescribedChoiceFlow } from "./index";

afterEach(cleanup);

it("says what it is and what it asks for, and a press picks it", () => {
  const onPick = vi.fn();
  const { container, getByText } = render(() => (
    <DescribedChoiceFlow>
      <DescribedChoiceCard
        name="Monthly"
        description="The same amount each month"
        asks={["Amount", "Day"]}
        onPick={onPick}
      />
    </DescribedChoiceFlow>
  ));
  expect(container.textContent).toBe(
    "MonthlyThe same amount each monthAmount · Day",
  );
  fireEvent.click(getByText("Monthly"));
  expect(onPick).toHaveBeenCalledTimes(1);
});
