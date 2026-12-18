import { useQuery, useQueryClient } from "@tanstack/react-query";
import { portal } from "../../constants/servicesConstants";
import { preLen } from "../../util/helper";

function findPoster(client, screenshot) {
  for (const key of ["vodSearch", "vod", "vodRow"]) {
    for (const [, result] of client.getQueriesData({ queryKey: [key] })) {
      for (const page of result?.pages ?? [result]) {
        const item = page?.data?.find((entry) =>
          String(entry.screenshots) === screenshot && entry.screenshot_uri
        );
        if (item) return portal + item.screenshot_uri;
      }
    }
  }
}

// Direct links only include the screenshot ID. Check once per series, not per card.
async function loadPoster(screenshot) {
  const jpg = `${portal}/stalker_portal/screenshots/${preLen(screenshot)}`;
  for (const extension of ["jpg", "PNG", "png"]) {
    const image = new Image();
    image.src = jpg.replace(/jpg$/, extension);
    try {
      await image.decode();
      return image.src;
    } catch {
      // The portal uses case-sensitive file names.
    }
  }
  return null;
}

export function useSeriesPoster(screenshot) {
  const client = useQueryClient();
  const { data } = useQuery({
    queryKey: ["seriesPoster", screenshot],
    enabled: /^\d+$/.test(screenshot),
    queryFn: () => findPoster(client, screenshot) ?? loadPoster(screenshot),
    staleTime: 30 * 60 * 1000,
  });
  return data ?? undefined;
}
