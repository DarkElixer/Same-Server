import { meaningful, mergeEpisode } from "./episodeFallback";
import { episodeLocations } from "./episodeNumbering";
import { useTmdb } from "../vod/useTmdb";
import { useQueries } from "@tanstack/react-query";
import { fetchWithAuth } from "../../services/apiIptv";

export function useEpisodeDetails(series, season, loaded, numbers) {
  const { title, year } = series;
  const show = useTmdb(series, true);
  const continuous = season > 1 && numbers.length > 0 && numbers.every((n) => Number(n) > 1);
  const locations = episodeLocations(season, numbers, show, loaded);
  const seasons = [...new Set(locations.map((entry) => entry.season))];
  const results = useQueries({
    queries: seasons.map((tmdbSeason) => ({
      queryKey: ["tmdb-season", title, year, tmdbSeason],
      enabled: Boolean(title) && Number.isInteger(season) && (!continuous || show !== undefined),
      staleTime: 30 * 60 * 1000,
      retry: 1,
      queryFn: async ({ signal }) => {
        const result = await fetchWithAuth(
          "/vod/season-metadata",
          { title, year, season: tmdbSeason },
          signal,
        );
        if (result.status === "fail") throw new Error("Episode metadata unavailable");
        return result.data ?? null;
      },
    })),
  });
  const bySeason = new Map(seasons.map((number, index) => [number, results[index].data]));
  const batches = [];
  const rows = loaded.map((episode, index) => {
    const { season: source, offset } = locations[index];
    const number = Number(episode.series_number) - offset;
    const primary = bySeason.get(source)?.episodes?.[number];
    const merged = mergeEpisode(episode, primary);
    const incomplete =
      !meaningful(merged.series_name) ||
      !merged.description ||
      (!merged.tmdbStill && !episode.screenshot_uri);
    if (!incomplete || !Number.isSafeInteger(number) || number < 1) return { merged };
    let batch = batches.at(-1);
    if (!batch || batch.season !== source || batch.page !== Math.floor(index / 14)) {
      batch = { page: Math.floor(index / 14), season: source, numbers: [], index: batches.length };
      batches.push(batch);
    }
    batch.numbers.push(number);
    return { merged, primary, batch, number };
  });
  const lookupTitle = show?.title || title;
  const lookupYear = show?.year || year;
  const extra = useQueries({
    queries: batches.map(({ season: source, numbers: missing }) => ({
      queryKey: ["episode-fallback", lookupTitle, lookupYear, source, missing],
      enabled:
        Boolean(lookupTitle) &&
        (!continuous || show !== undefined) &&
        !results[seasons.indexOf(source)].isPending,
      staleTime: 30 * 60 * 1000,
      gcTime: 5 * 60 * 1000,
      retry: false,
      queryFn: async ({ signal }) => {
        const response = await fetchWithAuth(
          "/vod/episode-fallback",
          {
            title: lookupTitle,
            year: lookupYear,
            season: source,
            numbers: missing,
          },
          signal,
        );
        return response.data ?? {};
      },
    })),
  });
  const items = rows.map(({ merged, primary, batch, number }, i) => {
    const fallback = batch && extra[batch.index].data?.[number];
    return fallback ? mergeEpisode(loaded[i], primary, fallback) : merged;
  });
  const tmdbSeason = seasons.find((number) => bySeason.get(number)?.id);
  const metadata = {
    id: bySeason.get(tmdbSeason)?.id,
    sony: items.some((item) => item.source?.sony),
    maze: items.find((item) => item.source?.maze)?.source.maze,
  };
  return { items, metadata, tmdbSeason };
}
