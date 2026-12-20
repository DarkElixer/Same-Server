import VodRowSkeleton from "./VodRowSkeleton";
import QuickPlay from "../../ui/QuickPlay";
import CatalogState from "../../ui/CatalogState";
import Rail from "./Rail";
import { useQueries } from "@tanstack/react-query";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { vodRowQuery } from "./vodRowQuery";
import { catalogItem as toCatalogItem } from "../../util/catalog";
import { tile } from "../../styles/mixins";
import { Heading } from "../../ui/Heading";
import TitlePoster from "../../ui/TitlePoster";
import FavoriteButton from "../../ui/FavoriteButton";
import { RowHeader, Wrapper } from "./homeRowStyles";

const TRENDING_LIMIT = 10;
const TRENDING_CATEGORY_LIMIT = 8; // bounds parallel catalog requests on the home page
// Trailers and cam rips are not watchable titles; keep them out of the ranking.
const EXCLUDED_CATEGORY = /upcoming|cam|rhymes|music|religious/i;

const TrendingWrapper = styled(Wrapper)`
  margin-top: 2rem;
`;

const RankedCard = styled.article`
  position: relative;
  flex: 0 0 clamp(14rem, 14vw, 21rem);
  aspect-ratio: 2/3;
`;
const PosterFrame = styled.div`
  ${tile} height:100%;
`;
const PosterLink = styled(Link)`
  display: block;
  position: relative;
  height: 100%;
`;
const Scrim = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(0deg, #150d1b, transparent 42%);
`;
const Rank = styled.span`
  position: absolute;
  top: 0;
  left: 1rem;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 3.2rem;
  height: 4rem;
  background: linear-gradient(150deg, #ffdaf1, #de88bf);
  color: #291627;
  font-size: 1.8rem;
  font-weight: 800;
  border-radius: 0 0 1rem 1rem;
  box-shadow: 0 3px 12px #10091e45;
`;

const Title = styled.p`
  position: absolute;
  right: 0.8rem;
  bottom: 0.85rem;
  left: 0.8rem;
  z-index: 2;
  font-size: 1.25rem;
  font-weight: 700;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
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
            <RankedCard key={catalogItem.id}>
              <PosterFrame>
                <PosterLink viewTransition to={catalogItem.url}>
                  <TitlePoster item={catalogItem} mini />
                  <Scrim />
                  <Rank aria-hidden="true">{index + 1}</Rank>
                  <Title>{catalogItem.title}</Title>
                </PosterLink>
                <QuickPlay item={catalogItem} />
                <FavoriteButton item={catalogItem} />
              </PosterFrame>
            </RankedCard>
          );
        })}
      </Rail>
    </TrendingWrapper>
  );
}

export default TrendingHindi;
