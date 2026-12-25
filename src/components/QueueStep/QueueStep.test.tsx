import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, expect, it } from "vitest";
import {
  PaymentToPlace,
  QueueEntries,
  QueueGroupRow,
  QueuePaymentRow,
  QueueStep,
} from "./index";

afterEach(cleanup);
const words = (ui: () => unknown) => render(ui as never).container.textContent;

it("puts the note over the queue, beside what is open", () => {
  expect(
    words(() => (
      <QueueStep note="2 hidden " queue="queue ">
        open
      </QueueStep>
    )),
  ).toBe("2 hidden queue open");
});

it("names a group with its key, its reason and its count", () => {
  expect(
    words(() => (
      <QueueGroupRow hotkey="1" name="Rent" reason=" known" count=" 4" />
    )),
  ).toBe("1Rent known 4");
});

it("gives a payment its end mark, its lines, then its date and amount", () => {
  expect(
    words(() => (
      <QueuePaymentRow
        name="Rent"
        end=" mark"
        history=" grouped before"
        category=" Office"
        date=" Mar 1"
        amount=" $5"
      />
    )),
  ).toBe("Rent mark grouped before Office Mar 1 $5");
});

it("shows the open payment, a line for each note, the actions and the picker", () => {
  expect(
    words(() => (
      <PaymentToPlace
        date="Mar 1 "
        account="Checking "
        category="Office "
        name="Rent "
        amount="$5 "
        notes={["No memo ", "Part of 2 "]}
        actions="actions "
        picker="picker"
      />
    )),
  ).toBe("Mar 1 Checking Office Rent $5 No memo Part of 2 actions picker");
});

it("lists the payments of one entry under its name", () => {
  expect(words(() => <QueueEntries title="Rent ">table</QueueEntries>)).toBe(
    "Rent table",
  );
});
