// Playback URLs are short-lived upstream links: never serve a cached one, and
// never refetch in the background (a changed src would restart the stream).
export const playbackQueryOptions = {
  staleTime: 0,
  gcTime: 0,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
};
