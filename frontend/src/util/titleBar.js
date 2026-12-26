/*
 * Where the top bar is on a title page:
 *   over   - clear, on the artwork; the rising sheet slides over it
 *   hidden - the sheet has reached the top and its tab row is docked there
 *   shown  - brought back by scrolling up
 */
export function nextBar(bar, { top, height, delta }) {
  // Switching to a short tab jumps back to the sheet's start, which is not the viewer scrolling up.
  if (Math.abs(top) <= 1 || (delta > 0 && top < 0)) return "hidden";
  if (top >= height) return "over";
  if (delta > 0) return bar === "shown" ? "hidden" : bar;
  if (delta < 0) return bar === "over" ? "over" : "shown";
  return bar;
}
