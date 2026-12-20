const STORAGE_KEY = "watchHistory";
const MAX_ITEMS = 100;

export function getHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function write(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // storage full/blocked: history is best-effort
  }
}

export function recordHistory({ url, title, poster, type, completed, category, watchedAt = Date.now() }) {
  const items = getHistory().filter((item) => item.url !== url);
  items.unshift({ url, title, poster, type, completed, category, watchedAt });
  write(items.sort((a,b) => b.watchedAt - a.watchedAt).slice(0, MAX_ITEMS));
}

export function removeHistory(url) {
  write(getHistory().filter((item) => item.url !== url));
}

export function clearHistory() {
  write([]);
}
