import { useSyncExternalStore } from "react";

const STORAGE_KEY = "favorites";
const listeners = new Set();
let cache = null; // parsed once; null = re-read from storage

function read() {
  if (cache === null) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      cache = raw ? JSON.parse(raw) : [];
    } catch {
      cache = [];
    }
  }
  return cache;
}

function write(items) {
  cache = items;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // storage full/blocked: keep the in-memory list so the UI stays consistent
  }
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Other tabs changed the list.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY && e.key !== null) return;
    cache = null;
    listeners.forEach((l) => l());
  });
}

export function getFavorites() {
  return read();
}

export function isFavorite(id) {
  return read().some((item) => item.id === id);
}

export function useFavorites() {
  return useSyncExternalStore(subscribe, read, () => []);
}

export function useIsFavorite(id) {
  return useSyncExternalStore(subscribe, () => isFavorite(id), () => false);
}

export function toggleFavorite(item) {
  const items = read();
  const exists = items.some((f) => f.id === item.id);
  if (exists) {
    write(items.filter((f) => f.id !== item.id));
    return false;
  }
  write([{ ...item, addedAt: Date.now() }, ...items]);
  return true;
}

export function removeFavorite(id) {
  write(read().filter((item) => item.id !== id));
}

// list: custom list name, or "" to move back to the default list.
export function setFavoriteList(id, list) {
  write(read().map((item) => (item.id === id ? { ...item, list: list || undefined } : item)));
}
