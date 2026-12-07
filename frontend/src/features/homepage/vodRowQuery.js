import { getAllCategoriesChannel } from "../../services/apiIptv";

// One definition for every consumer of a VOD row, so they share a cache entry.
// 30 min matches the server's CACHE_TTL.listings: refetching sooner only returns the same bytes.
export const vodRowQuery = (categoryId) => ({
  queryKey: ["vodRow", categoryId],
  queryFn: () => getAllCategoriesChannel("vod", categoryId, 1),
  staleTime: 30 * 60 * 1000,
});
