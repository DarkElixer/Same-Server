import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getVodItemBySearch } from "../../services/apiVod";
import { catalogItem } from "../../util/catalog";

export function useTitle(id, title) {
  return useTitleQuery(id, title).data;
}

export function useTitleQuery(id, title) {
  const client = useQueryClient();
  return useQuery({
    queryKey: ["title", id, title],
    initialData: () => {
      for (const key of ["searchSuggestions", "vodRow", "vodSearch", "vod"]) {
        for (const [, result] of client.getQueriesData({ queryKey: [key] })) {
          for (const page of result?.pages ?? [result]) {
            const match = page?.data?.find((entry) => String(entry.id) === id);
            if (match) return catalogItem(match);
          }
        }
      }
    },
    enabled: Boolean(title),
    queryFn: async ({ signal }) => {
      const search = title.split(/[(-]|\b(?:english|hindi|tamil|telugu)\b/i)[0].trim() || title;
      if (!search) return null;
      const results = await getVodItemBySearch("vod", search, 1, signal);
      const match = results.data.find((entry) => String(entry.id) === id);
      return match ? catalogItem(match) : client.getQueryData(["title", id, title]) ?? null;
    },
  });
}
