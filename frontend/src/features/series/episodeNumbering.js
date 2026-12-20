// The portal supplies the complete season's numbers even when only one page is loaded.
// Only translate absolute numbering when the TMDB season layout supports it.
export function episodeNumbering(season, numbers, show) {
  const original = { season, offset: 0 };
  if (season <= 1 || !numbers.length) return original;
  const first = numbers.reduce((min, n) => Math.min(min, Number(n)), Infinity);
  if (!Number.isSafeInteger(first) || first <= 1) return original;
  if (show?.seasons === 1) return { season: 1, offset: 0 };

  const counts = show?.episodeCounts;
  if (!counts?.[season]) return original;
  let offset = 0;
  for (let i = 1; i < season; i++) {
    if (!counts[i]) return original;
    offset += counts[i];
  }
  // A partial season starting at episode 3 isn't evidence of continuous numbering.
  if (first !== offset + 1 || numbers.some((n) => Number(n) > offset + counts[season])) return original;
  return { season, offset };
}

// A catalog may split a long run into batches that straddle TMDB season boundaries.
export function episodeLocations(season, numbers, show, loaded) {
  const fallback = episodeNumbering(season, numbers, show);
  const unchanged = () => loaded.map(() => fallback);
  if (season <= 1 || !show?.episodeCounts || !numbers.length || fallback.offset) return unchanged();
  const first = Math.min(...numbers);
  const last = Math.max(...numbers);
  if (first <= 1 || last - first + 1 !== numbers.length || last <= show.episodeCounts[season]) {
    return unchanged();
  }
  const spans = [];
  let offset = 0;
  for (let i = 1; i <= show.seasons; i++) {
    const count = show.episodeCounts[i];
    if (!Number.isSafeInteger(count) || count <= 0) return unchanged();
    spans.push({ season: i, offset, end: offset + count });
    offset += count;
  }
  if (last > offset || !spans.length) return unchanged();
  return loaded.map(({ series_number: number }) => {
    const span = spans.find((entry) => number > entry.offset && number <= entry.end);
    return span ? { season: span.season, offset: span.offset } : fallback;
  });
}
