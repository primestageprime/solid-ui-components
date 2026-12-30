import { readFileSync } from "node:fs";
import { describe, it, expect, vi } from "vitest";
import { createSignal } from "../../internal/solid-compat";
import { render, fireEvent, waitFor } from "@solidjs/testing-library";
import { createDragTransfer } from "../../hooks/createDragTransfer";
import { EntityCard } from "./index";

describe("EntityCard", () => {
  it("renders the required identifier region", () => {
    const { container, getByText } = render(() => (
      <EntityCard identifier="Pacific Trader" />
    ));
    expect(getByText("Pacific Trader")).toBeTruthy();
    expect(container.querySelector(".sui-entity-card__id")).toBeTruthy();
  });

  it("omits the status region when status is absent or empty", () => {
    const { container } = render(() => <EntityCard identifier="x" status="" />);
    expect(container.querySelector(".sui-entity-card__status")).toBeNull();
  });

  it("collapses the bottom row when timing/progress/counts are all absent", () => {
    const { container } = render(() => <EntityCard identifier="x" />);
    expect(container.querySelector(".sui-entity-card__bottom")).toBeNull();
  });

  it("renders the bottom row when any bottom region is present", () => {
    const { container, getByText } = render(() => (
      <EntityCard identifier="x" counts="3 ⚠" />
    ));
    expect(container.querySelector(".sui-entity-card__bottom")).toBeTruthy();
    expect(getByText("3 ⚠")).toBeTruthy();
  });

  it("keeps each ISO date of a text timing in one piece", () => {
    const text = "Payroll · from 2027-02-01 to 2027-11-30, monthly";
    const { container } = render(() => (
      <EntityCard identifier="X" timing={text} />
    ));
    expect(
      container.querySelector(".sui-entity-card__timing")?.textContent,
    ).toBe(text);
    const dates = container.querySelectorAll(".sui-whole-date");
    expect([...dates].map((el) => el.textContent)).toEqual([
      "2027-02-01",
      "2027-11-30",
    ]);
  });

  it("exposes button semantics and pressed state only when clickable", () => {
    const { container } = render(() => (
      <EntityCard identifier="x" selected onClick={() => {}} />
    ));
    const card = container.querySelector(".sui-entity-card") as HTMLElement;
    expect(card.getAttribute("role")).toBe("button");
    expect(card.getAttribute("aria-pressed")).toBe("true");
    expect(card.classList.contains("sui-entity-card--selected")).toBe(true);
  });

  it("fires onClick via keyboard (Enter) when interactive", () => {
    let clicks = 0;
    const { container } = render(() => (
      <EntityCard identifier="x" onClick={() => (clicks += 1)} />
    ));
    const card = container.querySelector(".sui-entity-card") as HTMLElement;
    fireEvent.keyDown(card, { key: "Enter" });
    expect(clicks).toBe(1);
  });

  it("renders the remove control and stops propagation to onClick", () => {
    let clicks = 0;
    let removed = 0;
    const { container } = render(() => (
      <EntityCard
        identifier="x"
        onClick={() => (clicks += 1)}
        onRemove={() => (removed += 1)}
      />
    ));
    const remove = container.querySelector(".sui-entity-card__remove") as HTMLElement;
    expect(remove).toBeTruthy();
    fireEvent.click(remove);
    expect(removed).toBe(1);
    expect(clicks).toBe(0);
  });

  it("can be picked up only with a drag source", () => {
    const onDragStart = vi.fn();
    const onDragEnd = vi.fn();
    const { container } = render(() => (
      <>
        <EntityCard identifier="x" drag={{ onDragStart, onDragEnd }} />
        <EntityCard identifier="y" />
      </>
    ));
    const [drags, stays] = [...container.querySelectorAll(".sui-entity-card")];
    expect(drags.getAttribute("draggable")).toBe("true");
    expect(stays.hasAttribute("draggable")).toBe(false);
    fireEvent.dragStart(drags);
    fireEvent.dragEnd(drags);
    expect(onDragStart).toHaveBeenCalledTimes(1);
    expect(onDragEnd).toHaveBeenCalledTimes(1);
  });

  it("takes a drop, and marks itself only while the load is over it", async () => {
    const onDrop = vi.fn();
    const { container } = render(() => {
      const drag = createDragTransfer<string>();
      return (
        <>
          <EntityCard identifier="x" drag={drag.source("x", "x")} />
          <EntityCard
            identifier="y"
            drop={drag.target({ takes: (load) => load === "x", onDrop })}
          />
        </>
      );
    });
    const [source, target] = [...container.querySelectorAll(".sui-entity-card")];
    const mark = () => target.getAttribute("data-drop");
    expect(source.hasAttribute("data-drop")).toBe(false);
    expect(mark()).toBe("idle");
    fireEvent.dragStart(source);
    await waitFor(() => expect(mark()).toBe("ready"));
    fireEvent.dragOver(target);
    expect(mark()).toBe("over");
    fireEvent.dragLeave(target);
    expect(mark()).toBe("ready");
    fireEvent.dragOver(target);
    fireEvent.drop(target);
    expect(onDrop).toHaveBeenCalledWith("x");
    expect(mark()).toBe("idle");
  });

  it("a button inside the card keeps its own keys", () => {
    const onClick = vi.fn();
    const { container } = render(() => (
      <EntityCard
        identifier="x"
        status={<button type="button">Edit</button>}
        onClick={onClick}
      />
    ));
    const button = container.querySelector("button") as HTMLElement;
    expect(fireEvent.keyDown(button, { key: "Enter" })).toBe(true);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("fades when muted, and still takes a click", () => {
    const onClick = vi.fn();
    const [muted, setMuted] = createSignal(true);
    const { container } = render(() => (
      <EntityCard identifier="x" muted={muted()} onClick={onClick} />
    ));
    const card = container.querySelector(".sui-entity-card") as HTMLElement;
    expect(card.classList.contains("sui-entity-card--muted")).toBe(true);
    fireEvent.click(card);
    expect(onClick).toHaveBeenCalledTimes(1);
    setMuted(false);
    expect(card.classList.contains("sui-entity-card--muted")).toBe(false);
  });

  // jsdom has no layout, so this reads the rule that the browser lays out by.
  it("the middle of the bottom line keeps the width of its buttons, and the timing wraps", () => {
    const css = readFileSync("src/components/EntityCard/EntityCard.css", "utf8");
    const rule = (name: string) =>
      css.match(new RegExp(`\\.sui-entity-card__${name} \\{([^}]*)\\}`))?.[1];
    expect(rule("progress")).toContain("min-width: min-content");
    expect(rule("timing")).toContain("min-width: 0");
    expect(rule("counts")).toContain("white-space: nowrap");
  });
});
