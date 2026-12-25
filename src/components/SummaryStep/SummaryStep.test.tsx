import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { afterEach, expect, it, vi } from "vitest";
import { AmountCard, CardBucket, SummaryStep } from "./index";

afterEach(cleanup);

it("stacks the lead, the metrics, the buckets and what is left out", () => {
  const { container } = render(() => (
    <SummaryStep lead="lead " metrics="metrics " leftOut="left out">
      <CardBucket title="Rent " total="$5/mo ">
        cards{" "}
      </CardBucket>
    </SummaryStep>
  ));
  expect(container.textContent).toBe("lead metrics Rent $5/mo cards left out");
});

it("shows the empty line in place of the buckets", () => {
  const { container } = render(() => (
    <SummaryStep metrics="metrics " empty="None yet" leftOut=" left out">
      buckets
    </SummaryStep>
  ));
  expect(container.textContent).toBe("metrics None yet left out");
});

it("opens a card on a click and says its amount and its warning", () => {
  const open = vi.fn();
  const { getByText } = render(() => (
    <AmountCard
      name="Pine Street"
      status="Fixed"
      amount={{ words: "$5/mo", way: "out" }}
      warning="Check the day"
      count="3 txns"
      onOpen={open}
    />
  ));
  getByText("Check the day");
  fireEvent.click(getByText("$5/mo"));
  expect(open).toHaveBeenCalledTimes(1);
});
