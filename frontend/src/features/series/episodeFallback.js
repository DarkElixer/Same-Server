export function meaningful(value) {
  const text = value?.trim();
  return text && !/^(?:episode\s*\d+|\d{4}-\d{2}-\d{2})$/i.test(text) ? text : undefined;
}

export function mergeEpisode(episode, primary, fallback) {
  const name = meaningful(primary?.title) || meaningful(episode.series_name);
  const description = primary?.description?.trim() || episode.description?.trim();
  const still = primary?.still || episode.screenshot_uri;
  const used =
    (!name && meaningful(fallback?.title)) ||
    (!description && fallback?.description) ||
    (!still && fallback?.still);
  return {
    ...episode,
    series_name: name || meaningful(fallback?.title) || episode.series_name,
    description: description || fallback?.description,
    tmdbStill: primary?.still || (!still ? fallback?.still : undefined),
    source: used ? fallback : undefined,
  };
}
