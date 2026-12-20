import { getLiveCmdURL } from "../util/helper.js";
import { hydrate } from "@tanstack/react-query";

const lifetime = 7 * 86400000;
const limit = 180;
const storeName = "catalog";
const fields = [
  "id",
  "name",
  "title",
  "is_series",
  "screenshots",
  "screenshot_uri",
  "year",
  "count",
  "genres_str",
  "description",
  "actors",
  "director",
  "season_number",
  "series_number",
  "series_name",
  "date_add",
];

// Portal records can also contain stream commands. Keep only catalog fields.
function record(item) {
  return Object.fromEntries(fields.filter((key) => key in item).map((key) => [key, item[key]]));
}

function page({ data, total_items, max_page_items }) {
  return {
    total_items,
    max_page_items,
    data: data.map((item, index) => {
      const result = record(item);
      // The same season-wide number list is repeated on every episode.
      if (index === 0 && Array.isArray(item.series)) result.series = item.series;
      return result;
    }),
  };
}

// The channel ID in a playback route can differ from the catalog record ID.
// Store the identifier, never the provider command or its query string.
function channelPage({ data, total_items, max_page_items }) {
  return {
    total_items,
    max_page_items,
    data: data.map(({ id, name, logo, cmd, playbackId }) => {
      const identifier = playbackId ?? (cmd && getLiveCmdURL(cmd));
      return {
        id,
        name,
        logo,
        playbackId: identifier && /^[\w.]+$/.test(identifier) ? identifier : String(id),
      };
    }),
  };
}

function snapshot(type, data) {
  switch (type) {
    case "liveCategories":
    case "vodCategories":
      return data.map(record);
    case "searchSuggestions":
      return { data: data.data.slice(0, 6).map(record) };
    case "vodRow":
    case "seriesPage":
      return page(data);
    case "vodSearch":
    case "live":
    case "vod":
    case "series":
      return {
        pages: data.pages.slice(0, 3).map(type === "live" ? channelPage : page),
        pageParams: data.pageParams.slice(0, 3),
      };
    case "title":
    case "seriesPoster":
    case "tmdb-title":
    case "tmdb-season":
      return data;
  }
}

export function catalogEntry({ queryKey, queryHash, state }) {
  if (state.isInvalidated || state.status !== "success" || !state.data) return;
  const [type, term] = queryKey;
  if (type === "vodSearch" || type === "searchSuggestions") {
    if (typeof term !== "string" || !term.trim() || term.length > 200) return;
    if (type === "searchSuggestions" && term.trim().length < 2) return;
  }
  const data = snapshot(type, state.data);
  if (!data) return;
  return {
    queryKey,
    queryHash,
    state: { ...state, data, isInvalidated: true, fetchStatus: "idle", fetchMeta: null },
  };
}

export function restoreCatalog(client, entries, now = Date.now()) {
  // Hydration keeps newer network responses and ongoing fetches intact.
  const queries = entries.filter(
    (entry) =>
      Array.isArray(entry?.queryKey) &&
      entry.state?.status === "success" &&
      entry.state.dataUpdatedAt > now - lifetime &&
      entry.state.dataUpdatedAt <= now,
  );
  hydrate(client, { queries });
}

export function startCatalogCache(client) {
  // Never block routing on disk access or on storage permission.
  let request;
  try {
    request = indexedDB.open("same-server-catalog-v1", 1);
  } catch {
    return;
  }
  request.onupgradeneeded = () => {
    const store = request.result.createObjectStore(storeName, { keyPath: "queryHash" });
    store.createIndex("updated", "state.dataUpdatedAt");
  };
  request.onsuccess = () => {
    const db = request.result;
    const pending = new Map();
    let timer;
    function flush() {
      clearTimeout(timer);
      if (!pending.size) return;
      try {
        const store = db.transaction(storeName, "readwrite").objectStore(storeName);
        for (const entry of pending.values()) store.put(entry);
        const keys = store.index("updated").getAllKeys();
        keys.onsuccess = () => {
          for (const key of keys.result.slice(0, -limit)) store.delete(key);
        };
      } catch {
        // A closed or unavailable database must not interrupt browsing.
      }
      pending.clear();
    }
    function save(query) {
      const entry = catalogEntry(query);
      if (!entry) return;
      if (!pending.size) timer = setTimeout(flush, 200);
      pending.set(entry.queryHash, entry);
    }
    const store = db.transaction(storeName, "readwrite").objectStore(storeName);
    const index = store.index("updated");
    const expired = index.getAllKeys(IDBKeyRange.upperBound(Date.now() - lifetime));
    expired.onsuccess = () => {
      for (const key of expired.result) store.delete(key);
    };
    const saved = index.getAll(IDBKeyRange.lowerBound(Date.now() - lifetime));
    saved.onsuccess = () => restoreCatalog(client, saved.result);
    const cache = client.getQueryCache();
    cache.getAll().forEach(save);
    const unsubscribe = cache.subscribe(({ type, query, action }) => {
      if (type === "added" || (type === "updated" && action.type === "success")) save(query);
    });
    function onVisibilityChange() {
      if (document.hidden) flush();
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", flush);
    db.onversionchange = () => {
      unsubscribe();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", flush);
      clearTimeout(timer);
      db.close();
    };
  };
}
