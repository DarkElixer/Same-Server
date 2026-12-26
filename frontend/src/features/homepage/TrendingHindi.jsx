import VodRowSkeleton from "./VodRowSkeleton";
import QuickPlay from "../../ui/QuickPlay";
import CatalogState from "../../ui/CatalogState";
import Rail from "./Rail";
import { useQueries } from "@tanstack/react-query";
import styled from "styled-components";
import { vodRowQuery } from "./vodRowQuery";
import { catalogItem as toCatalogItem } from "../../util/catalog";
import { Heading } from "../../ui/Heading";
import TitlePoster from "../../ui/TitlePoster";
import FavoriteButton from "../../ui/FavoriteButton";
import { Art, PosterCard, PosterLink } from "../../ui/catalogStyles";
import { RowHeader, Wrapper } from "./homeRowStyles";

const TRENDING_LIMIT = 10;
const TRENDING_CATEGORY_LIMIT = 8; // bounds parallel catalog requests on the home page
// Trailers and cam rips are not watchable titles; keep them out of the ranking.
const EXCLUDED_CATEGORY = /upcoming|cam|rhymes|music|religious/i;

const TrendingWrapper = styled(Wrapper)`
  margin-top: 2rem;
`;

const Rank = styled.span`
  position: absolute;
  top: 0.8rem;
  left: 0.8rem;
  z-index: 3;
  display: grid;
  place-items: center;
  min-width: 3rem;
  height: 3rem;
  padding-inline: 0.6rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.accent};
  color: ${({ theme }) => theme.colors.onAccent};
  font-size: 1.5rem;
  font-weight: 700;
`;

function popularityScore(item) {
  return Number(item.count ?? 0) || 0;
}

function TrendingHindi({ categories: allCategories, omit = [] }) {
  const categories = allCategories.filter((category) => !EXCLUDED_CATEGORY.test(category.title));
  const queries = useQueries({
    queries: categories.slice(0, TRENDING_CATEGORY_LIMIT).map((category) => vodRowQuery(category.id)),
  });

  const unique = new Map();
  for (const item of queries.flatMap((query) => query.data?.data ?? [])) {
    if (item?.id && !omit.includes(item.id) && !unique.has(item.id)) unique.set(item.id, item);
  }
  const items = [...unique.values()]
    .sort((first, second) => popularityScore(second) - popularityScore(first))
    .slice(0, TRENDING_LIMIT);

  if (queries.some((query) => query.isLoading)) return <VodRowSkeleton ranked />;
  if (!items.length) {
    const failed = queries.filter((query) => query.isError);
    return failed.length ? (
      <CatalogState
        title="Couldn’t load Trending Hindi"
        retry={() => failed.forEach((query) => query.refetch())}
      />
    ) : null;
  }

  return (
    <TrendingWrapper>
      <RowHeader>
        <div>
          <Heading as="h2" $type="title">
            Trending Hindi
          </Heading>
        </div>
      </RowHeader>
      <Rail portrait title="Trending Hindi">
        {items.map((item, index) => {
          const catalogItem = toCatalogItem(item);
          return (
            <PosterCard key={catalogItem.id}>
              <PosterLink viewTransition to={catalogItem.url}>
                <Art>
                  <TitlePoster item={catalogItem} mini />
                  <Rank aria-hidden="true">{index + 1}</Rank>
                </Art>
                <p>{catalogItem.title}</p>
              </PosterLink>
              <QuickPlay item={catalogItem} />
              <FavoriteButton item={catalogItem} />
            </PosterCard>
          );
        })}
      </Rail>
    </TrendingWrapper>
  );
}

export default TrendingHindi;
