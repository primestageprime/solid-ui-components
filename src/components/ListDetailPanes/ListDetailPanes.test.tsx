import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, expect, it } from "vitest";
import { ListDetailPanes } from "./index";

afterEach(cleanup);

it("puts the notices over the list, its note and the detail", () => {
  const { container } = render(() => (
    <ListDetailPanes
      notices={<p>notice</p>}
      list="list"
      note="note"
      detail="detail"
    />
  ));
  expect(container.textContent).toBe("noticelistnotedetail");
});

it("scrolls the detail inside a pane of the page's height", () => {
  const { getByText } = render(() => (
    <ListDetailPanes list={<i>list</i>} detail={<b>detail</b>} />
  ));
  const pane = getByText("detail").parentElement!;
  expect([pane.style.overflow, pane.style.height]).toEqual(["auto", "100%"]);
});
