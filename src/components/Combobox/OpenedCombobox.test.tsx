import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, expect, it } from "vitest";
import { OpenedCombobox } from "./index";

afterEach(cleanup);

it("takes the focus as soon as it is on the page", async () => {
  const { getByPlaceholderText } = render(() => (
    <OpenedCombobox
      options={() => [{ value: "1", label: "Rent" }]}
      placeholder="Group…"
    />
  ));
  await Promise.resolve();
  expect(document.activeElement).toBe(getByPlaceholderText("Group…"));
});
