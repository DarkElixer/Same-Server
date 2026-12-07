import { useInfiniteQuery, keepPreviousData } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import { useEffect } from "react";

function useInfiniteSeriesScrolling(
  type,
  query,
  callback,
  { sort: sortType, selectedEpisodeRange }
) {
  const initPage = selectedEpisodeRange?.start || 1;
  let endPage = selectedEpisodeRange?.end || Infinity;
  const { ref, inView } = useInView();
  /* eslint-disable */
  const { total_items, ...excludedQuery } = query;
  const { data, fetchNextPage, isFetchingNextPage, status, hasNextPage, refetch, isPlaceholderData, isFetchNextPageError } =
    useInfiniteQuery({
      queryKey: [type, excludedQuery, sortType, selectedEpisodeRange],
      queryFn: ({ pageParam }) =>
        callback({ ...query, sortType, page: pageParam }),
      staleTime: Infinity,
      initialPageParam: initPage,
      getNextPageParam: (lastPage, allPages, lastPageParam) => {
        endPage =
          endPage === Infinity ? Math.ceil(lastPage.total_items / 14) : endPage;
        if (lastPageParam >= endPage) return undefined;
        return lastPageParam + 1;
      },
      placeholderData: keepPreviousData,
    });
  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);
  return { ref, data, isFetchingNextPage, status, hasNextPage, fetchNextPage, refetch, isPlaceholderData, isFetchNextPageError };
}

export { useInfiniteSeriesScrolling };
