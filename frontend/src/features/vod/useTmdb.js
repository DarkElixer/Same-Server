import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "../../services/apiIptv";

// Leave room for the active hero and season when many poster tiles appear at once.
const pending = [];
let loading = 0;
function drain() {
  while (loading < 3 && pending.length) {
    const { run, resolve, reject } = pending.shift();
    loading++;
    run()
      .then(resolve, reject)
      .finally(() => {
        loading--;
        drain();
      });
  }
}

function loadPoster(run) {
  return new Promise((resolve, reject) => {
    pending.push({ run, resolve, reject });
    drain();
  });
}

export function useTmdb({ title, type, year }, details, enabled = true) {
  const { data } = useQuery({
    queryKey: ["tmdb-title", type, title, year, details],
    enabled: enabled && Boolean(title) && ["movie", "series"].includes(type),
    staleTime: 30 * 60 * 1000,
    retry: 1,
    queryFn: ({ signal }) => {
      async function load() {
        if (signal.aborted) return null;
        const response = await fetchWithAuth("/vod/title-metadata", { title, type, year, details }, signal);
        if (response.status === "fail") throw new Error("Title metadata unavailable");
        return response.data ?? null;
      }
      return details ? load() : loadPoster(load);
    },
  });
  return data;
}

export function useTitleDetails(item) {
  const tmdb = useTmdb(item, true);
  if (!tmdb) return item;
  return {
    ...item,
    tmdb,
    title: tmdb.title || item.title,
    year: tmdb.year || item.year,
    description: tmdb.description || item.description,
    genre: tmdb.genre || item.genre,
    actors: tmdb.actors || item.actors,
    director: tmdb.director || item.director,
  };
}
