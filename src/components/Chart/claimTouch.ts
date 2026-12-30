/**
 * Keeps a finger's drag on a drawn handle. Running down, a drag along time is
 * the page's own scroll gesture, and browsers ignore `touch-action` on shapes
 * inside an svg, so the move itself is refused. `claims` says when (read at
 * the move); a tap still clicks.
 */
export function claimTouch(el: Element, claims: () => boolean): void {
  el.addEventListener(
    "touchmove",
    (e) => {
      if (claims()) e.preventDefault();
    },
    { passive: false },
  );
}
