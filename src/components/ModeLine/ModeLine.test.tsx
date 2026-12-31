import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { ModeLine } from "./index";
import { createModeLineMessages } from "./message";

describe("ModeLine", () => {
  it("draws the status, and an empty live region, when nothing is posted", () => {
    render(() => <ModeLine status="3 running" message={null} />);
    expect(screen.getByText("3 running")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("draws a message in the live region it already had, beside the status", () => {
    const line = createModeLineMessages();
    render(() => (
      <>
        <button type="button" onClick={() => line.post("Saved")}>
          Post
        </button>
        <ModeLine status="3 running" message={line.message()} />
      </>
    ));
    const region = screen.getByRole("status");
    fireEvent.click(screen.getByText("Post"));
    expect(screen.getByRole("status")).toBe(region);
    expect(region.textContent).toBe("Saved");
    expect(region.textContent).not.toContain("3 running");
    expect(screen.getByText("3 running")).toBeTruthy();
  });

  it("draws the same words anew when they are posted twice", () => {
    const line = createModeLineMessages();
    render(() => <ModeLine message={line.message()} />);
    line.post("Saved");
    const first = screen.getByText("Saved");
    line.post("Saved");
    expect(screen.getByText("Saved")).not.toBe(first);
  });

  it("keeps the same element while a message leaves, with its full text", () => {
    const base = { id: 1, text: "Saved" };
    const line = createModeLineMessages();
    line.post("Saved");
    const { container } = render(() => (
      <>
        <ModeLine message={line.message()} />
        <ModeLine message={{ ...base, leaving: true }} />
      </>
    ));
    const [holding, leaving] = Array.from(
      container.querySelectorAll(".sui-mode-line__message"),
    );
    expect(holding.classList.contains("sui-mode-line__message--leaving")).toBe(
      false,
    );
    expect(leaving.classList.contains("sui-mode-line__message--leaving")).toBe(
      true,
    );
    expect(leaving.getAttribute("title")).toBe("Saved");
  });
});
