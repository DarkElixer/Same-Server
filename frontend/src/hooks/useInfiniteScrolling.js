import { useInfiniteQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import { useEffect } from "react";

function useInfiniteScrolling(type, query, callback, { autoLoad = true, loadAll = false, enabled = true, key = type } = {}) {
  const { ref, inView } = useInView();
  const { data, fetchNextPage, isFetching, isFetchingNextPage, status, hasNextPage, refetch, isFetchNextPageError } =
    useInfiniteQuery({
      queryKey: [key, query],
      enabled,
      queryFn: ({ pageParam }) => callback(type, query, pageParam),
      staleTime: Infinity,
      initialPageParam: 1,
      getNextPageParam: (lastPage, _allPages, lastPageParam) => {
        const pageSize = Number(lastPage.max_page_items) || 14;
        const pageCount = Math.ceil(lastPage.total_items / pageSize);
        return lastPageParam < pageCount ? lastPageParam + 1 : undefined;
      },
    });
  useEffect(() => {
    if (enabled && (loadAll || (autoLoad && inView)) && hasNextPage && !isFetching && !isFetchNextPageError) {
      fetchNextPage({ cancelRefetch: false });
    }
  }, [autoLoad, enabled, fetchNextPage, hasNextPage, inView, isFetching, isFetchNextPageError, loadAll]);
  return { ref, data, isFetchingNextPage, status, hasNextPage, fetchNextPage, refetch, isFetchNextPageError };
}

export { useInfiniteScrolling };
