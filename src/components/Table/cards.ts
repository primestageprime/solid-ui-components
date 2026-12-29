// Card form of a table on a phone held upright (cards.css): which tables stack,
// and what each cell is on the card. Pure.
import { find } from "../../fn";
import type { TableColumn } from "./types";

/** A table this narrow reads fine as a table, so it stays one. */
export const BRIEF_COLUMNS = 2;

/** `cells` counts every column drawn, actions and checkboxes aside. */
export const stacksToCards = (cells: number): boolean => cells > BRIEF_COLUMNS;

/** The column shown top left: the one marked `title`, else the first that is not actions. */
export const titleColumn = <T>(
  columns: TableColumn<T>[],
): TableColumn<T> | undefined =>
  find<TableColumn<T>>((c) => c.card === "title")(columns) ??
  find<TableColumn<T>>((c) => c.card !== "actions")(columns);

export type CardRole = "title" | "actions" | "field";

export const cardRole = <T>(
  column: TableColumn<T>,
  title: TableColumn<T> | undefined,
): CardRole =>
  column.card === "actions"
    ? "actions"
    : column.id === title?.id
      ? "title"
      : "field";

/** The label beside a field's value; only a text header can be repeated per row. */
export const cardLabel = <T>(column: TableColumn<T>): string | undefined => {
  if (typeof column.header !== "string" || column.header === "") return undefined;
  return column.group ? `${column.group} ${column.header}` : column.header;
};
