import QuickPlay from "../../ui/QuickPlay";
import Rail from "./Rail";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { vodRowQuery } from "./vodRowQuery";
import { catalogItem } from "../../util/catalog";
import { Art, MoreButton, PosterCard, PosterLink } from "../../ui/catalogStyles";
import { Heading } from "../../ui/Heading";
import TitlePoster from "../../ui/TitlePoster";
import FavoriteButton from "../../ui/FavoriteButton";
import VodRowSkeleton from "./VodRowSkeleton";
import { Wrapper, RowHeader, ViewAllLink } from "./homeRowStyles";

function VodRow({ title, categoryId, viewAllLink, mode = "all", excludeId, omit = [], related }) {
  const { data, isLoading, isError, refetch } = useQuery(vodRowQuery(categoryId));

  if (isLoading) return <VodRowSkeleton />;

  const candidates = (data?.data ?? []).filter(
    (record) =>
      String(record.id) !== excludeId &&
      (mode === "all" || (mode === "movie") === (String(record.is_series) === "0")),
  );
  const genres = (text = "") =>
    String(text)
      .split(/[|,]/)
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);
  const preferred = genres(related?.genre);
  const score = (record) => genres(record.genres_str || "").filter((g) => preferred.includes(g)).length;
  const items = candidates.filter((record) => !omit.includes(record.id));
  if (related) items.sort((a, b) => score(b) - score(a));
  if (isError && !data)
    return (
      <Wrapper>
        <h2>{title}</h2>
        <MoreButton onClick={() => refetch()}>Retry</MoreButton>
      </Wrapper>
    );
  if (!items.length)
    return related ? (
      <Wrapper>
        <Link to="/vod/categories">Explore all genres →</Link>
      </Wrapper>
    ) : null;

  return (
    <Wrapper>
      <RowHeader>
        <Heading as="h2" $type="title">
          {related && score(items[0])
            ? "Similar genres"
            : title
                .split(" | ")
                .map((part) =>
                  part
                    .toLowerCase()
                    .replace(/\b\w/g, (c) => c.toUpperCase())
                    .replace(/\b(4k|uhd|tv)\b/gi, (c) => c.toUpperCase()),
                )
                .join(" · ")}
        </Heading>
        {viewAllLink && <ViewAllLink to={viewAllLink}>See all</ViewAllLink>}
      </RowHeader>
      <Rail portrait title={title}>
        {items.map((series) => {
          const item = catalogItem(series);
          return (
            <PosterCard key={series.id}>
              <PosterLink viewTransition to={item.url}>
                <Art>
                  <TitlePoster item={item} />
                </Art>
                <p>{series.name}</p>
              </PosterLink>
              <QuickPlay item={item} />
              <FavoriteButton item={item} />
            </PosterCard>
          );
        })}
      </Rail>
    </Wrapper>
  );
}

export default VodRow;
