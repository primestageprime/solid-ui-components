// restFocus — a place for the focus when its control went off or away.
//
// A button that is disabled after it did its work drops the focus on the page's
// body, and the next Tab then starts from the top. The row or the section that
// held the button takes the focus instead, under its own name, until the person
// moves on. A focus that is still on a working control stays there.

const isLost = (): boolean => {
  const at = document.activeElement;
  return at === null || at === document.body || at.matches(":disabled");
};

/** Give a lost focus to `box`. `name` is for a box with no name of its own. */
export const restFocus = (box: HTMLElement | null | undefined, name?: string): void => {
  if (!box || !isLost()) return;
  const lent = {
    tabindex: "-1",
    ...(name === undefined ? {} : { role: "group", "aria-label": name }),
  };
  Object.entries(lent).forEach(([key, value]) => {
    box.setAttribute(key, value);
  });
  box.addEventListener(
    "blur",
    () => {
      Object.keys(lent).forEach((key) => {
        box.removeAttribute(key);
      });
    },
    { once: true },
  );
  box.focus({ preventScroll: true });
};
