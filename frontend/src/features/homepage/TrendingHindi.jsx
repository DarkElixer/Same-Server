import { useQueries } from "@tanstack/react-query";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { getAllCategoriesChannel } from "../../services/apiIptv";
import { portal } from "../../constants/servicesConstants";
import { replaceSpecialChars } from "../../util/helper";
import { tile } from "../../styles/mixins";
import { Heading } from "../../ui/Heading";
import Image from "../../ui/Image";
import FavoriteButton from "../../ui/FavoriteButton";
import { Row, RowHeader, Wrapper } from "./homeRowStyles";

const TRENDING_LIMIT = 10;
// Trailers and cam rips are not watchable titles; keep them out of the ranking.
const EXCLUDED_CATEGORY = /upcoming|cam|rhymes|music|religious/i;

const TrendingWrapper = styled(Wrapper)`
  margin-top: 3.6rem;
`;

const Intro = styled.p`
  margin-top: 0.5rem;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 1.3rem;
`;

const RankedCard = styled.article`
  position: relative;
  display: flex;
  align-items: flex-end;
  flex: 0 0 236px;
  height: 286px;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    transform: translateY(-6px);
  }

  @media (max-width: 600px) {
    flex-basis: 182px;
    height: 216px;
  }
`;

const PosterFrame = styled.div`
  ${tile}
  position: relative;
  z-index: 1;
  flex: 0 0 176px;
  height: 264px;

  @media (max-width: 600px) {
    flex-basis: 132px;
    height: 198px;
  }
`;

const PosterLink = styled(Link)`
  display: block;
  position: relative;
  width: 100%;
  height: 100%;
  color: ${({ theme }) => theme.colors.text};
`;

const Scrim = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(0deg, rgba(7, 7, 15, 0.94), transparent 58%);
`;

const Rank = styled.span`
  position: relative;
  z-index: 0;
  width: 6.8rem;
  margin-right: -1.6rem;
  color: transparent;
  font: 800 8.8rem/0.72 "Space Grotesk", sans-serif;
  font-style: italic;
  letter-spacing: -0.16em;
  -webkit-text-stroke: 2px rgba(255, 255, 255, 0.72);
  text-shadow: 0 0.8rem 1.6rem rgba(0, 0, 0, 0.42);

  @media (max-width: 600px) {
    width: 5rem;
    margin-right: -1.1rem;
    font-size: 6.4rem;
    -webkit-text-stroke-width: 1.5px;
  }
`;

const Title = styled.p`
  position: absolute;
  right: 0.8rem;
  bottom: 0.85rem;
  left: 0.8rem;
  z-index: 2;
  font-size: 1.25rem;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

function popularityScore(item) {
  return Number(item.count ?? 0) || 0;
}

function toCatalogItem(item) {
  const isMovie = item.is_series === "0";
  const url = isMovie
    ? `/movie/play/${replaceSpecialChars(item.name)}-${item.id}`
    : `/series/${replaceSpecialChars(item.name)}-${item.screenshots}-${item.id}`;
  const poster = item.screenshot_uri ? `${portal}${item.screenshot_uri}` : undefined;

  return {
    id: `vod-${item.id}`,
    type: isMovie ? "movie" : "series",
    title: item.name,
    poster,
    url,
  };
}

function TrendingHindi({ categories: allCategories }) {
  const categories = allCategories.filter((category) => !EXCLUDED_CATEGORY.test(category.title));
  const queries = useQueries({
    queries: categories.map((category) => ({
      queryKey: ["vodRow", category.id],
      queryFn: () => getAllCategoriesChannel("vod", category.id, 1),
      staleTime: 30 * 60 * 1000,
    })),
  });

  const items = queries
    .flatMap((query) => query.data?.data ?? [])
    .filter((item, index, allItems) => item?.id && allItems.findIndex((candidate) => candidate.id === item.id) === index)
    .sort((first, second) => popularityScore(second) - popularityScore(first))
    .slice(0, TRENDING_LIMIT);

  if (queries.some((query) => query.isLoading) || items.length === 0) return null;

  return (
    <TrendingWrapper>
      <RowHeader>
        <div>
          <Heading as="h2" $type="title">Trending Hindi This Week</Heading>
          <Intro>Popular picks from your Hindi catalog</Intro>
        </div>
      </RowHeader>
      <Row>
        {items.map((item, index) => {
          const catalogItem = toCatalogItem(item);
          return (
            <RankedCard key={catalogItem.id}>
              <Rank>{index + 1}</Rank>
              <PosterFrame>
                <PosterLink to={catalogItem.url}>
                  <Image src={catalogItem.poster} altText="" />
                  <Scrim />
                  <Title>{catalogItem.title}</Title>
                </PosterLink>
                <FavoriteButton item={catalogItem} />
              </PosterFrame>
            </RankedCard>
          );
        })}
      </Row>
    </TrendingWrapper>
  );
}

export default TrendingHindi;
