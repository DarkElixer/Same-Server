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
