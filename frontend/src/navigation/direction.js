// Rank controls by their edges, not just their centers. A tall poster and a
// short text button can still be in the same column.
export function nearest(origin, candidates, direction) {
  const horizontal = direction === "ArrowLeft" || direction === "ArrowRight";
  const reverse = direction === "ArrowLeft" || direction === "ArrowUp";
  const [start, end, cross, far] = horizontal
    ? ["left", "right", "top", "bottom"]
    : ["top", "bottom", "left", "right"];

  let best;
  let score = Infinity;
  for (const { node, rect } of candidates) {
    const gap = reverse ? origin[start] - rect[end] : rect[start] - origin[end];
    if (gap < -2) continue;
    const offset = Math.abs(origin[cross] + origin[far] - rect[cross] - rect[far]) / 2;
    const miss = Math.max(0, origin[cross] - rect[far], rect[cross] - origin[far]);
    if (horizontal && miss > 0) continue;
    const distance = gap + offset * 0.35 + miss * 2;
    if (distance < score) {
      best = node;
      score = distance;
    }
  }
  return best;
}
