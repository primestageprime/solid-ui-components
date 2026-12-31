import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it } from "vitest";
import {
  QuietShareBarList,
  ShareBarColumns,
  StrongShareBarList,
} from "./index";

const PARTS = [
  { label: "Retail", size: 400, value: "$400", share: "80%" },
  { label: "Repairs", size: 100, value: "$100", share: "20%" },
];
const widths = (root: HTMLElement) =>
  [...root.querySelectorAll<HTMLElement>("[aria-hidden] [style*='width']")].map(
    (el) => el.style.width,
  );

describe("ShareBarList", () => {
  it("draws each bar against the largest part, and says the share it is given", () => {
    const { container } = render(() => (
      <StrongShareBarList title="In" total="$500 /mo" parts={PARTS} />
    ));
    expect(container.textContent).toBe(
      "In $500 /moRetail$40080%Repairs$10020%",
    );
    expect(widths(container)).toEqual(["100%", "25%"]);
  });

  it("says None for a list with no parts", () => {
    const { container } = render(() => (
      <ShareBarColumns>
        <QuietShareBarList title="Out" total="$0 /mo" parts={[]} />
      </ShareBarColumns>
    ));
    expect(container.textContent).toBe("Out $0 /moNone");
  });

  const leaf = (label: string, size: number) => ({
    label,
    size,
    value: `$${size}`,
    share: `${size}%`,
  });
  const treeWith = (rent: number) => [
    {
      ...leaf("Work", 60),
      parts: [{ ...leaf("Jobs", 60), parts: [leaf("Paving", 60)] }],
    },
    leaf("Rent", rent),
  ];

  it("opens a part that has parts, to any depth", () => {
    const { container, getByRole, queryByText } = render(() => (
      <QuietShareBarList title="Out" total="$90" parts={treeWith(30)} />
    ));
    expect(queryByText("Jobs")).toBeNull();
    fireEvent.click(getByRole("button", { name: "Open Work" }));
    fireEvent.click(getByRole("button", { name: "Open Jobs" }));
    expect(container.textContent).toBe(
      "Out $90Work$6060%Jobs$6060%Paving$6060%Rent$3030%",
    );
    const close = getByRole("button", { name: "Close Work" });
    expect(close.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(close);
    expect(queryByText("Jobs")).toBeNull();
  });

  it("opens on a click on the row, and a part without parts has no button", () => {
    const { getByText, queryByText, queryAllByRole } = render(() => (
      <QuietShareBarList title="Out" total="$90" parts={treeWith(30)} />
    ));
    fireEvent.click(getByText("Rent"));
    expect(queryAllByRole("button")).toHaveLength(1);
    fireEvent.click(getByText("Work"));
    expect(queryByText("Jobs")).not.toBeNull();
  });

  it("keeps a row open when its figures change", () => {
    const [rent, setRent] = createSignal(30);
    const { getByText, queryByText } = render(() => (
      <QuietShareBarList title="Out" total="$90" parts={treeWith(rent())} />
    ));
    fireEvent.click(getByText("Work"));
    setRent(40);
    expect(queryByText("$40")).not.toBeNull();
    expect(queryByText("Jobs")).not.toBeNull();
  });
});
