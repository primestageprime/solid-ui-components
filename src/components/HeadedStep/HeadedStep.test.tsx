import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { afterEach, expect, it, vi } from "vitest";
import { ApproveRow, CheckQuestions, HeadedStep } from "./index";

afterEach(cleanup);

it("heads its parts with a title and a count", () => {
  const { container } = render(() => (
    <HeadedStep title="People " count="3 people ">
      parts
    </HeadedStep>
  ));
  expect(container.textContent).toBe("People 3 people parts");
});

it("draws nothing without a question", () => {
  const { container } = render(() => (
    <CheckQuestions title="Same job?" questions={[]} />
  ));
  expect(container.textContent).toBe("");
});

it("reports each press, also on the checked option", () => {
  const press = vi.fn();
  const { getByRole, getByLabelText } = render(() => (
    <CheckQuestions
      title="Same job?"
      questions={[
        {
          label: "Same job? Ann",
          facts: ["Paid $10"],
          options: [{ label: "Yes", checked: true, onPress: press }],
        },
      ]}
    />
  ));
  getByRole("group", { name: "Same job? Ann" });
  fireEvent.click(getByLabelText("Yes"));
  expect(press).toHaveBeenCalledTimes(1);
});

it("approves with its one button", () => {
  const approve = vi.fn();
  const { getByRole } = render(() => (
    <ApproveRow facts={["Tax: 8%"]} action="Looks right" onApprove={approve} />
  ));
  fireEvent.click(getByRole("button", { name: "Looks right" }));
  expect(approve).toHaveBeenCalledTimes(1);
});
