const axios = require("axios");
const { catalogTitle, titleKey } = require("./catalogTitle");
const cache = new Map();

// Some dual-stack networks reset the IPv4 connection before TLS completes.
async function tmdbRequest(url, options) {
  try {
    return await fetch(url, options);
  } catch (error) {
    if (error.cause?.code !== "ECONNRESET") throw error;
    const { data } = await axios.get(url, { ...options, family: 6, maxRedirects: 0 });
    return { ok: true, json: () => data };
  }
}
let active = 0;
const waiting = [];

async function load(path, token, request) {
  if (active >= 6) {
    if (waiting.length >= 36) throw new Error("Busy");
    await new Promise((resolve) => waiting.push(resolve));
  } else {
    active++;
  }
  try {
    const response = await request("https://api.themoviedb.org/3/" + path, {
      headers: { Authorization: "Bearer " + token },
      signal: AbortSignal.timeout(6500),
    });
    if (!response.ok) throw new Error("TMDB unavailable");
    return await response.json();
  } finally {
    const next = waiting.shift();
    if (next) next();
    else active--;
  }
}

// Cache the pending promise too, including when it is waiting for a slot.
function lookup(path, token, request) {
  const previous = cache.get(path);
  if (previous?.expires > Date.now()) return previous.value;
  if (cache.size >= 250) cache.delete(cache.keys().next().value);
  const value = load(path, token, request).catch((error) => {
    cache.delete(path);
    throw error;
  });
  cache.set(path, { value, expires: Date.now() + 3600000 });
  return value;
}

async function matchTitle({ title, year, type }, token, request) {
  if (!token || typeof title !== "string" || title.length > 200 || !["movie", "series"].includes(type))
    return null;
  const tv = type === "series";
  const parsed = catalogTitle(title, type);
  const expectedYear = Number.isInteger(year) && year > 1800 && year < 2200 ? year : parsed.year;

  for (const query of parsed.candidates) {
    const key = titleKey(query);
    if (!key) continue;
    const params = new URLSearchParams({ query, language: "en-US" });
    if (expectedYear) params.set(tv ? "first_air_date_year" : "primary_release_year", expectedYear);
    const { results } = await lookup("search/" + (tv ? "tv" : "movie") + "?" + params, token, request);
    const matches = results.filter((result) => {
      const names = tv ? [result.name, result.original_name] : [result.title, result.original_title];
      return names.some((name) => titleKey(name) === key);
    });
    if (!matches.length) continue;
    const eligible = matches.filter((result) => {
      const date = tv ? result.first_air_date : result.release_date;
      return !expectedYear || date?.slice(0, 4) === String(expectedYear);
    });
    // Never resolve an ambiguous title by falling through to a shorter name.
    return eligible.length === 1 && Number.isInteger(eligible[0].id) ? eligible[0] : null;
  }
  return null;
}

function art(path, size) {
  return /^\/[\w-]+\.jpg$/.test(path) ? "https://image.tmdb.org/t/p/" + size + path : undefined;
}

async function titleMetadata(input, token, request = tmdbRequest) {
  const match = await matchTitle(input, token, request);
  if (!match) return null;
  const tv = input.type === "series";
  const path = (tv ? "tv/" : "movie/") + match.id;
  let record = match;
  if (input.details === true) {
    try {
      const detail = await lookup(path + "?language=en-US&append_to_response=credits", token, request);
      record = { ...match, ...detail };
    } catch {
      // Search still provides artwork and an overview if credits are unavailable.
    }
  }
  const names = (people) =>
    people
      ?.slice(0, 6)
      .map((person) => person.name)
      .filter(Boolean)
      .join(", ");
  const creators = tv
    ? record.created_by
    : record.credits?.crew?.filter((person) => person.job === "Director");
  return {
    path,
    title: tv ? record.name : record.title,
    poster: art(record.poster_path, "w500"),
    backdrop: art(record.backdrop_path, "original"),
    description: record.overview?.trim(),
    rating: record.vote_count > 0 && record.vote_average > 0 ? record.vote_average.toFixed(1) : undefined,
    votes: record.vote_count || undefined,
    year: Number((tv ? record.first_air_date : record.release_date)?.slice(0, 4)) || undefined,
    genre: record.genres?.map((genre) => genre.name).join(" | "),
    runtime: tv ? undefined : record.runtime || undefined,
    seasons: tv ? record.number_of_seasons : undefined,
    episodeCounts:
      tv && record.seasons
        ? Object.fromEntries(
            record.seasons
              .filter((s) => s.season_number > 0 && Number.isInteger(s.episode_count))
              .map((s) => [s.season_number, s.episode_count]),
          )
        : undefined,
    actors: names(record.credits?.cast),
    director: names(creators),
    languages: record.spoken_languages?.map((language) => language.english_name).join(", "),
  };
}

async function getTitleMetadata(req, res) {
  try {
    const data = await titleMetadata(req.body || {}, process.env.TMDB_READ_TOKEN);
    res.json({ data });
  } catch {
    res.status(503).json({ status: "fail", data: null });
  }
}

async function seasonMetadata({ title, year, season }, token, request = tmdbRequest) {
  if (!Number.isInteger(season) || season < 0 || season > 9999) return null;
  const match = await matchTitle({ title, year, type: "series" }, token, request);
  if (!match) return null;
  const id = match.id;
  const data = await lookup("tv/" + id + "/season/" + season + "?language=en-US", token, request);
  const episodes = {};
  for (const item of data.episodes) {
    if (item.season_number !== season || !Number.isInteger(item.episode_number)) continue;
    episodes[item.episode_number] = {
      title: item.name?.trim(),
      description: item.overview?.trim(),
      still: /^\/[\w-]+\.jpg$/.test(item.still_path)
        ? "https://image.tmdb.org/t/p/w300" + item.still_path
        : undefined,
    };
  }
  return { id, episodes };
}

async function getSeasonMetadata(req, res) {
  try {
    const data = await seasonMetadata(req.body || {}, process.env.TMDB_READ_TOKEN);
    res.json({ data });
  } catch {
    res.status(503).json({ status: "fail", data: null });
  }
}

module.exports = { getSeasonMetadata, seasonMetadata, getTitleMetadata, titleMetadata };
