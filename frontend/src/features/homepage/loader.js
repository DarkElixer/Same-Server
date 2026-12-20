import { getAllCategories } from "../../services/apiIptv";
import { vodRowQuery } from "./vodRowQuery";

export function loader(client, url) {
  // The router starts this loader in parallel with the page and navigation imports.
  client.prefetchQuery({ queryKey: ["vodCategories"], queryFn: () => getAllCategories("vod") });
  const feed = new URL(url).searchParams.get("feed");
  if (feed !== "movie" && feed !== "series") client.prefetchQuery(vodRowQuery("*"));

  // Fire-and-forget: warming the server session is not a render dependency, so
  // don't make every homepage navigation wait on a round trip.
  fetch("/authenticate").catch((err) => {
    console.error("[Home loader] Session warm error:", err);
  });
  return null;
}
