import { useParams } from "react-router-dom";
import { useRef, useState } from "react";
import { PiArrowLeft } from "react-icons/pi";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { useInfiniteSeriesScrolling } from "./useInfiniteSeriesScrolling";
import { portal } from "../../constants/servicesConstants";
import { getOrignalNmae, preLen } from "../../util/helper";
import { getSeriesOrMovie } from "../../services/apiVod";
import { Heading } from "../../ui/Heading";
import { GridBox } from "../../ui/GridBox";
import { Footer } from "../../ui/Footer";
import { Box } from "../../ui/Box";
import StyledSelect from "../../ui/Select";
import Image from "../../ui/Image";
import Group from "../../ui/Group";
import GridSkeleton from "../../ui/GridSkeleton";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { BackLink, HeaderDescription, MoreButton } from "../../ui/catalogStyles";

function SeriesSeasonEpisodesList() {
  const totalItems = useRef(0);
  const { query, sortAsc, apply, dockProps } = useListControls();
  const { seriesName, seasonNo } = useParams();
  const [sort, setSort] = useState("name-desc");
  const [selectedEpisodeRange, setSelectedEpisodeRange] = useState({ start: 1, end: Infinity });
  const seasonId = seasonNo.split("-").pop();
  const [screenshot, seriesId] = seriesName.split("-").slice(-2);
  const seriesTitle = getOrignalNmae(seriesName.slice(0, seriesName.lastIndexOf("-")));
  const {
    ref, data, isFetchingNextPage, status, hasNextPage, fetchNextPage, refetch, isPlaceholderData, isFetchNextPageError,
  } = useInfiniteSeriesScrolling(
    "series",
    { movieId: seriesId, seasonId, total_items: totalItems.current },
    getSeriesOrMovie,
    { sort, selectedEpisodeRange }
  );

  if (data && !isPlaceholderData) totalItems.current = data.pages[0]?.data?.[0]?.series?.length ?? 0;
  const loaded = data?.pages.flatMap((page) => page.data) ?? [];
  const episodes = apply(loaded, (e) => e.name);
  if (sort === "name-asc" && !sortAsc) episodes.sort((first, second) => Number(first.series_number) - Number(second.series_number));

  return (
    <>
      <PageHeader>
        <BackLink to={`/series/${seriesName}`}><PiArrowLeft aria-hidden="true" /> All seasons</BackLink>
        <Heading $type="display">{seriesTitle}</Heading>
        <div className="top">
          <HeaderDescription>{getOrignalNmae(seasonNo)} episodes</HeaderDescription>
          <StyledSelect
            aria-label="Sort episodes"
            onChange={(event) => {
              setSort(event.target.value);
              setSelectedEpisodeRange({ start: 1, end: Infinity });
            }}
            value={sort}
          >
            <option value="name-desc">Latest episode first</option>
            <option value="name-asc">Episode number</option>
          </StyledSelect>
        </div>
        {loaded.length > 0 && (
          <FilterDock {...dockProps} searchPlaceholder="Search episodes" />
        )}
        {data && <Group data={data} selectedEpisodeRange={selectedEpisodeRange} setSelectedEpisodeRange={setSelectedEpisodeRange} />}
      </PageHeader>
      {status === "pending" || isPlaceholderData ? <GridSkeleton /> :
        status === "error" && !data ? <CatalogState title="Couldn’t load episodes" retry={refetch} /> :
        episodes.length === 0 && !hasNextPage ? <CatalogState title={loaded.length ? "No episodes match your search" : "No episodes available"} /> :
        <GridBox>
          {episodes.map((episode) => (
            <Box key={episode.id} to={`play/episode-${episode.series_number}-${episode.id}`}>
              <Image src={screenshot ? `${portal}/stalker_portal/screenshots/${preLen(screenshot)}` : undefined} />
              <p>{episode.name}</p>
            </Box>
          ))}
          {hasNextPage && !query && (
            <Footer ref={ref}>
              <MoreButton type="button" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage ? "Loading episodes…" : isFetchNextPageError ? "Retry loading episodes" : "Load more episodes"}
              </MoreButton>
            </Footer>
          )}
        </GridBox>}
    </>
  );
}

export default SeriesSeasonEpisodesList;
