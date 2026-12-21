const axios = require("axios");
const { titleKey, catalogTitle } = require("./catalogTitle");
const { feedFor, loadFeed } = require("./sonyEpisodes");

// Cap retained JSON bytes, concurrent downloads and unique cold requests. A
// saturated fallback returns immediately and never queues work behind playback.
const cache = new Map();
const pending = new Map();
const budget = 6 * 1024 * 1024;
let bytes = 0;
let starts = [];

async function cached(key, load) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) {
    cache.delete(key);
    cache.set(key, hit);
    return hit.value;
  }
  if (pending.has(key)) return pending.get(key);
  starts = starts.filter((time) => time > Date.now() - 60000);
  if (pending.size >= 2 || starts.length >= 15) return null;
  starts.push(Date.now());
  const task = load()
    .catch(() => null)
    .then((value) => {
      const size = Buffer.byteLength(JSON.stringify(value));
      if (size > budget) return value;
      if (hit && cache.delete(key)) bytes -= hit.size;
      while (bytes + size > budget || cache.size >= 128) {
        const oldest = cache.keys().next().value;
        bytes -= cache.get(oldest).size;
        cache.delete(oldest);
      }
      bytes += size;
      cache.set(key, { value, size, expires: Date.now() + (value ? 21600000 : 300000) });
      return value;
    })
    .finally(() => pending.delete(key));
  pending.set(key, task);
  return task;
}

async function maze(path) {
  const { data } = await axios.get("https://api.tvmaze.com/" + path, {
    timeout: 5000,
    maxRedirects: 0,
    maxContentLength: 4 * 1024 * 1024,
  });
  return data;
}

async function mazeEpisodes(title, year, season, request = maze) {
  const matches = (await request("search/shows?q=" + encodeURIComponent(title)))
    .map((item) => item.show)
    .filter(
      (show) =>
        titleKey(show.name) === titleKey(title) && (!year || show.premiered?.slice(0, 4) === String(year)),
    );
  if (matches.length !== 1 || !Number.isInteger(matches[0].id)) return null;
  const id = matches[0].id;
  const seasons = await request("shows/" + id + "/seasons");
  const source = seasons.find((s) => s.number === season);
  if (!Number.isInteger(source?.id)) return null;
  const episodes = {};
  for (const ep of await request("seasons/" + source.id + "/episodes")) {
    if (ep.type !== "regular" || ep.season !== season || !Number.isInteger(ep.number)) continue;
    episodes[ep.number] = {
      title: ep.name,
      description: ep.summary?.replace(/<[^>]*>/g, "").trim(),
      still: /^https:\/\/static\.tvmaze\.com\//.test(ep.image?.medium) ? ep.image.medium : undefined,
      maze: id,
    };
  }
  return episodes;
}

async function fallback({ title, year, season, numbers }) {
  if (
    typeof title !== "string" ||
    title.length > 200 ||
    !Number.isInteger(season) ||
    season < 1 ||
    !Array.isArray(numbers) ||
    numbers.length > 14 ||
    !numbers.every((n) => Number.isSafeInteger(n) && n > 0 && n <= 100000)
  )
    return {};
  const name = catalogTitle(title, "series").candidates[0];
  const key = titleKey(name);
  if (!key || !numbers.length) return {};
  const result = {};
  // Sony's public feed uses absolute numbering. Never guess across seasons.
  const parts = new Set(season === 1 ? numbers.map((n) => feedFor(key, n)).filter(Boolean) : []);
  if (parts.size) {
    await Promise.all(
      [...parts].slice(0, 2).map(async (part) => {
        const entries = await cached("sony:" + part, () => loadFeed(part));
        for (const n of numbers) {
          const entry = entries?.[key + ":" + n];
          if (entry && feedFor(key, n) === part) result[n] = { ...entry, sony: true };
        }
      }),
    );
  }
  if (numbers.some((number) => !result[number])) {
    const date = Number.isInteger(year) ? year : undefined;
    const entries = await cached("maze:" + key + ":" + date + ":" + season, () =>
      mazeEpisodes(name, date, season),
    );
    for (const n of numbers) if (!result[n] && entries?.[n]) result[n] = entries[n];
  }
  return result;
}

async function getEpisodeFallback(req, res) {
  const data = await fallback(req.body || {}).catch(() => ({}));
  res.json({ data });
}

module.exports = { fallback, getEpisodeFallback, mazeEpisodes };
