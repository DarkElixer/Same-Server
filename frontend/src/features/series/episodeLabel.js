export function episodeLabel(episode) {
  const label = `Episode ${episode.series_number}`;
  const name = episode.series_name?.trim() || episode.name?.replace(/^episode\s*\d+\b[. :–-]*/i, "").trim();
  const dated = /^\d{4}-\d{2}-\d{2}$/.test(name);
  const title = !dated && name ? name : label;
  const date = dated ? name : episode.date_add?.slice(0, 10);
  return { label, title, dated, date };
}
