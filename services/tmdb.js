const axios = require("axios");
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

const normalize = (name) => name?.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

async function matchTitle({ title, year, type }, token, request) {
  if (!token || typeof title !== "string" || title.length > 200 || !["movie", "series"].includes(type))
    return null;
  const tv = type === "series";
  // Remove provider labels without cutting real names such as The English Patient.
  const source = tv
    ? title.replace(/^sony sab hindi\s*:?\s+/i, "").replace(/\s+hindi tv serials$/i, "")
    : title;
  const query = source
    .replace(/^(?:colors(?: tv)?|zee(?: tv)?|sony(?: tv)?|star plus|sab tv)\s*(?:hindi)?\s*:\s*/i, "")
    .replace(/\s+-\s+[^|]+\|.*$/, "")
    .replace(
      /[([](?:english|hindi|tamil|telugu|malayalam|kannada|bangla|bengali|punjabi|marathi|dubbed|netflix|prime video|hotstar|4k|uhd)\b.*$/i,
      "",
    )
    .trim()
    .replace(
      /\s+(?:english|hindi|tamil|telugu|malayalam|kannada|bangla|bengali|punjabi|marathi)(?:[ -]+(?:netflix|prime video|hotstar|dubbed|4k|uhd))*$/i,
      "",
    )
    .replace(/\s*\(\d{4}\)$/, "")
    .trim();
  if (!normalize(query)) return null;
  const params = new URLSearchParams({ query, language: "en-US" });
  const dated = Number.isInteger(year) && year > 1800 && year < 2200;
  if (dated) params.set(tv ? "first_air_date_year" : "primary_release_year", year);
  const { results } = await lookup("search/" + (tv ? "tv" : "movie") + "?" + params, token, request);
  const matches = results.filter((result) => {
    const names = tv ? [result.name, result.original_name] : [result.title, result.original_title];
    const date = tv ? result.first_air_date : result.release_date;
    return (
      names.some((name) => normalize(name) === normalize(query)) &&
      (!dated || date?.slice(0, 4) === String(year))
    );
  });
  return matches.length === 1 && Number.isInteger(matches[0].id) ? matches[0] : null;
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
