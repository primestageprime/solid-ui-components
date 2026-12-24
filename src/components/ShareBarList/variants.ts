import { createShareBarList } from "./ShareBarList";

/** Bars in the text's own ink: the side that matters more, such as money in. */
export const StrongShareBarList = createShareBarList({
  ink: "var(--sui-text-primary)",
});
/** Bars in muted ink: the other side, such as money out. */
export const QuietShareBarList = createShareBarList({
  ink: "var(--sui-text-muted)",
});
