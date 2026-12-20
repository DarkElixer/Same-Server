// The provider paginates newest first, but individual pages can arrive out of order.
export function newestEntry(entries, field) {
  return entries?.reduce((best, entry) => {
    const number = Number(entry[field]);
    if (!Number.isFinite(number)) return best;
    return !best || number > Number(best[field]) ? entry : best;
  }, null);
}

export function episodeOrder(params) {
  return params.get("episodes") === "oldest" ? "name-asc" : "name-desc";
}

export function episodeRanges(numbers, sort) {
  const ranges = [];
  for (let i = 0; i < numbers.length; i += 14) {
    const group = numbers.slice(i, i + 14);
    const low = Math.min(...group);
    const high = Math.max(...group);
    ranges.push(low === high ? String(low) : `${low}–${high}`);
  }
  return sort === "name-asc" ? ranges.reverse() : ranges;
}
