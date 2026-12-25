/** `text` in at most `room` characters: a longer one is cut and ends in an
 *  ellipsis. A printed line cannot scroll, and the browser's own ellipsis is no
 *  text, so a program that reads the page would miss it. */
export const cutTo = (text: string, room: number): string =>
  text.length <= room
    ? text
    : `${text.slice(0, Math.max(1, room - 1)).trimEnd()}\u2026`;
