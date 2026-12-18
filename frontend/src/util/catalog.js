import { portal } from "../constants/servicesConstants.js";
import { replaceSpecialChars } from "./helper.js";

export function catalogItem(record) {
  const movie = String(record.is_series) === "0";
  const slug = replaceSpecialChars(record.name);
  const play = movie ? `/movie/play/${slug}-${record.id}` : undefined;
  return {
    id: `vod-${record.id}`,
    type: movie ? "movie" : "series",
    title: record.name,
    poster: record.screenshot_uri ? portal + record.screenshot_uri : undefined,
    url: movie
      ? `/movie/${record.id}?title=${encodeURIComponent(record.name)}`
      : `/series/${slug}-${record.screenshots}-${record.id}`,
    play,
    year: Number(record.year) || undefined,
    genre: typeof record.genres_str === "string" ? record.genres_str : undefined,
    description: typeof record.description === "string" ? record.description.trim() : undefined,
    actors: record.actors,
    director: record.director,
  };
}
