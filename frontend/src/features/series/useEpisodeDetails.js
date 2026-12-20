import { episodeNumbering } from "./episodeNumbering";
import { useTmdb } from "../vod/useTmdb";
import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "../../services/apiIptv";

export function useEpisodeDetails(series, season, loaded, numbers) {
  const { title, year } = series;
  const show = useTmdb(series, true);
  const continuous = season > 1 && numbers.length > 0 && numbers.every((n) => Number(n) > 1);
  const { season: tmdbSeason, offset } = episodeNumbering(season, numbers, show);
  const { data: metadata } = useQuery({
    queryKey: ["tmdb-season", title, year, tmdbSeason],
    enabled:
      Boolean(title) &&
      Number.isInteger(season) &&
      (season <= 1 || loaded.length > 0) &&
      (!continuous || show !== undefined),
    staleTime: 30 * 60 * 1000,
    retry: 1,
    queryFn: async ({ signal }) => {
      const result = await fetchWithAuth("/vod/season-metadata", { title, year, season: tmdbSeason }, signal);
      if (result.status === "fail") throw new Error("Episode metadata unavailable");
      return result.data ?? null;
    },
  });
  const items = loaded.map((episode) => {
    const details = metadata?.episodes?.[Number(episode.series_number) - offset];
    if (!details) return episode;
    return {
      ...episode,
      series_name: details.title || episode.series_name,
      description: details.description || episode.description,
      tmdbStill: details.still,
    };
  });
  return { items, metadata, tmdbSeason };
}
