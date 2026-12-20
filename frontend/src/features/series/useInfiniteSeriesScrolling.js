import { useInfiniteQuery, keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import { useEffect } from "react";

// The provider sends newest pages first. The API needs the count to reverse page order.
export async function seriesPage(client, callback, query, sortType, page) {
  const get = (number) =>
    client.fetchQuery({
      staleTime: 5 * 60 * 1000,
      queryKey: ["seriesPage", query.movieId, query.seasonId, number],
      queryFn: () => callback({ ...query, page: number }),
    });
  if (sortType !== "name-asc") return get(page);
  const first = await get(1);
  const count = first.data[0]?.series?.length || Number(first.total_items) || 0;
  const last = Math.max(1, Math.ceil(count / 14));
  return get(Math.max(1, last - page + 1));
}

function useInfiniteSeriesScrolling(type, query, callback, { sort: sortType, selectedEpisodeRange }) {
  const initPage = selectedEpisodeRange?.start || 1;
  const client = useQueryClient();
  const { ref, inView } = useInView();
  const {
    data,
    fetchNextPage,
    isFetchingNextPage,
    status,
    hasNextPage,
    refetch,
    isPlaceholderData,
    isFetchNextPageError,
  } = useInfiniteQuery({
    queryKey: [type, query, sortType, selectedEpisodeRange],
    queryFn: ({ pageParam }) => seriesPage(client, callback, query, sortType, pageParam),
    staleTime: 5 * 60 * 1000,
    initialPageParam: initPage,
    getNextPageParam: (lastPage, allPages, lastPageParam) => {
      const count = lastPage.data[0]?.series?.length || Number(lastPage.total_items) || 0;
      const endPage = Math.min(selectedEpisodeRange?.end ?? Infinity, Math.ceil(count / 14));
      if (lastPageParam >= endPage) return undefined;
      return lastPageParam + 1;
    },
    placeholderData: keepPreviousData,
  });
  useEffect(() => {
    if (inView && hasNextPage && !isFetchNextPageError) {
      fetchNextPage({ cancelRefetch: false });
    }
  }, [inView, hasNextPage, isFetchNextPageError, fetchNextPage]);
  return {
    ref,
    data,
    isFetchingNextPage,
    status,
    hasNextPage,
    fetchNextPage,
    refetch,
    isPlaceholderData,
    isFetchNextPageError,
  };
}

export { useInfiniteSeriesScrolling };
