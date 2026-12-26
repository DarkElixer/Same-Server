const STORAGE_KEY = "recentSearches";
const MAX_ITEMS = 8;

export function getRecentSearches() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter((term) => typeof term === "string") : [];
  } catch {
    return [];
  }
}

function write(terms) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(terms));
  } catch {
    // storage full/blocked: recent searches are best-effort
  }
}

export function addSearch(terms, term) {
  const rest = terms.filter((item) => item.toLowerCase() !== term.toLowerCase());
  return [term, ...rest].slice(0, MAX_ITEMS);
}

export function recordSearch(term) {
  if (term) write(addSearch(getRecentSearches(), term));
}

export function clearRecentSearches() {
  write([]);
}
