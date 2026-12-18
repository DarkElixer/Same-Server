import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import styled from "styled-components";
import { useTitle } from "../vod/useTitle";
import { Summary } from "../vod/TitleDetails";
import { getContinueWatching } from "../../util/continueWatching";
import Feature from "../../ui/Feature";
import SeriesSeasonEpisodesList from "./SeriesSeasonEpisodesList";
import { pill, pillOn } from "../../styles/mixins";
import { useState } from "react";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { seriesPage, useInfiniteSeriesScrolling } from "./useInfiniteSeriesScrolling";
import { useSeriesPoster } from "./useSeriesPoster";
import { getOrignalNmae } from "../../util/helper";
import { getSeriesOrMovie } from "../../services/apiVod";
import { Footer } from "../../ui/Footer";
import StyledSelect from "../../ui/Select";
import GridSkeleton from "../../ui/GridSkeleton";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";

import { MoreButton } from "../../ui/catalogStyles";

const Seasons = styled.div`
  display: flex;
  align-items: center;
  overflow-x: auto;
  gap: 0.8rem;
  padding: 0.4rem;
  a {
    ${pill} min-height:4.4rem;
  }
  a[aria-current] {
    ${pillOn}
  }
`;

function SeriesSeasonsList() {
  const { query, sortAsc, apply, dockProps } = useListControls("season");
  const [sort, setSort] = useState("name-asc");
  const { seriesName, seasonNo } = useParams();
  const [screenshot, seriesId] = seriesName.split("-").slice(-2);
  const poster = useSeriesPoster(screenshot);
  const seriesTitle = getOrignalNmae(seriesName.slice(0, seriesName.lastIndexOf("-")))
    .toLowerCase()
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
  const { ref, data, isFetchingNextPage, status, hasNextPage, fetchNextPage, refetch, isFetchNextPageError } =
    useInfiniteSeriesScrolling("series", { movieId: seriesId }, getSeriesOrMovie, { sort });
  const loaded = data?.pages.flatMap((page) => page.data) ?? [];
  const seasons = apply(loaded, (s) => s.name);

  if (sort === "name-asc" && !sortAsc)
    seasons.sort((first, second) => Number(first.season_number) - Number(second.season_number));

  const title = useTitle(seriesId, seriesTitle);
  const root = `/series/${seriesName}`;
  const item = title || { id: `vod-${seriesId}`, title: seriesTitle, type: "series", poster, url: root };
  const resume = getContinueWatching().find((entry) => entry.url.startsWith(root + "/"));
  const client = useQueryClient();
  const first = loaded.find((season) => Number(season.season_number) === 1);
  const { data: premiere } = useQuery({
    queryKey: ["premiere", seriesId, first?.id],
    enabled: Boolean(first && !resume),
    queryFn: () =>
      seriesPage(client, getSeriesOrMovie, { movieId: seriesId, seasonId: first.id }, "name-asc", 1),
  });
  const episode = premiere?.data?.find((entry) => Number(entry.series_number) === 1);
  const play = resume?.url || (episode && `${root}/season-1-${first.id}/play/episode-1-${episode.id}`);
  const defaultSeason = first || loaded[0];
  const selected =
    seasonNo ||
    resume?.url.split("/")[3] ||
    (defaultSeason && `season-${defaultSeason.season_number}-${defaultSeason.id}`);

  return (
    <>
      <Feature item={item} play={play} label={resume ? "Resume" : "Play S1 E1"} />
      <Summary item={item}>
        {status === "pending" && !selected && <GridSkeleton />}
        {status === "error" && !data && <CatalogState title="Couldn’t load seasons" retry={refetch} />}
        {loaded.length > 1 || hasNextPage ? (
          <PageHeader>
            <Seasons>
              {seasons.map((season) => {
                const slug = `season-${season.season_number}-${season.id}`;
                return (
                  <Link
                    key={season.id}
                    aria-current={selected === slug ? "page" : undefined}
                    to={`${root}/${slug}`}
                    preventScrollReset
                  >
                    {season.name}
                  </Link>
                );
              })}
            </Seasons>
            <details open={Boolean(query || sortAsc)}>
              <summary>Find or sort seasons</summary>
              <StyledSelect
                aria-label="Sort seasons"
                onChange={(event) => setSort(event.target.value)}
                value={sort}
              >
                <option value="name-desc">Latest season first</option>
                <option value="name-asc">Season number</option>
              </StyledSelect>
              <FilterDock {...dockProps} searchPlaceholder="Search seasons" />
            </details>
            {hasNextPage && (
              <Footer ref={ref}>
                <MoreButton onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                  {isFetchingNextPage ? "Loading…" : isFetchNextPageError ? "Retry" : "More seasons"}
                </MoreButton>
              </Footer>
            )}
            {query && !seasons.length && <p>No matching seasons</p>}
          </PageHeader>
        ) : null}
        {selected ? (
          <SeriesSeasonEpisodesList key={selected} selected={selected} />
        ) : (
          status === "success" && <CatalogState title="No seasons available" />
        )}
      </Summary>
    </>
  );
}

export default SeriesSeasonsList;
