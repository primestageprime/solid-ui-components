import { render, screen } from "@solidjs/testing-library";
import { expect, it } from "vitest";
import { createDragScope, type DragScope } from "../../hooks/createDragScope";
import { pointer } from "../../test-utils";
import { DragLabel } from "./DragLabel";

it("only the component the drag started in draws the label, and it follows the pointer", () => {
  let drag!: DragScope;
  const { getByText } = render(() => {
    drag = createDragScope();
    return (
      <>
        <button
          type="button"
          onPointerDown={(e) =>
            drag.start(e, { source: "list", id: "a", label: "Calendar" })
          }
        >
          grip
        </button>
        <DragLabel drag={drag} source="list" />
        <DragLabel drag={drag} source="board" />
      </>
    );
  });
  const p = pointer(getByText("grip"));
  p.down({ clientX: 0, clientY: 0 });
  expect(screen.queryByText("Calendar")).toBeNull();
  p.move({ clientX: 100, clientY: 50 });
  expect(screen.getAllByText("Calendar")).toHaveLength(1);
  expect(screen.getByText("Calendar").style.transform).toBe(
    "translate(112px, 60px)",
  );
  p.up();
  expect(screen.queryByText("Calendar")).toBeNull();
});
