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
        const result = await fetchWithAuth("/vod/season-metadata", { title, year, season: tmdbSeason }, signal);
        if (result.status === "fail") throw new Error("Episode metadata unavailable");
        return result.data ?? null;
      },
    })),
  });
  const bySeason = new Map(seasons.map((number, index) => [number, results[index].data]));
  const items = loaded.map((episode, index) => {
    const { season: source, offset } = locations[index];
    const details = bySeason.get(source)?.episodes?.[Number(episode.series_number) - offset];
    if (!details) return episode;
    return {
      ...episode,
      series_name: details.title || episode.series_name,
      description: details.description || episode.description,
      tmdbStill: details.still,
    };
  });
  const tmdbSeason = seasons.find((number) => bySeason.get(number)?.id);
  return { items, metadata: bySeason.get(tmdbSeason), tmdbSeason };
}
