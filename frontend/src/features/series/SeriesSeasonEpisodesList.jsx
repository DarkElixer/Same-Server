import MediaRow, { MediaList } from "../../ui/MediaRow";
import { portal } from "../../constants/servicesConstants";
import { useParams, useSearchParams } from "react-router-dom";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { useInfiniteSeriesScrolling } from "./useInfiniteSeriesScrolling";
import { useSeriesPoster } from "./useSeriesPoster";
import { getOrignalNmae } from "../../util/helper";
import { getSeriesOrMovie } from "../../services/apiVod";
import { Footer } from "../../ui/Footer";
import StyledSelect from "../../ui/Select";
import Group from "../../ui/Group";
import GridSkeleton from "../../ui/GridSkeleton";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { HeaderDescription, MoreButton } from "../../ui/catalogStyles";

function SeriesSeasonEpisodesList({ selected: seasonNo }) {
  const { sortAsc, apply, dockProps } = useListControls();
  const { seriesName } = useParams();
  const [params, setParams] = useSearchParams();
  const sort = params.get("episodes") === "latest" ? "name-desc" : "name-asc";
  const page = Number(params.get("range"));
  const selectedEpisodeRange =
    Number.isSafeInteger(page) && page > 0 ? { start: page, end: page } : { start: 1, end: Infinity };

  function setSelectedEpisodeRange(range, order = sort) {
    const next = new URLSearchParams(params);
    if (order === "name-desc") next.set("episodes", "latest");
    else next.delete("episodes");
    if (range.end === Infinity) next.delete("range");
    else next.set("range", String(range.start));
    setParams(next, { replace: true, preventScrollReset: true });
  }
  const seasonId = seasonNo.split("-").pop();
  const [screenshot, seriesId] = seriesName.split("-").slice(-2);
  const poster = useSeriesPoster(screenshot);
  const {
    ref,
    data,
    isFetchingNextPage,
    status,
    hasNextPage,
    fetchNextPage,
    refetch,
    isPlaceholderData,
    isFetchNextPageError,
  } = useInfiniteSeriesScrolling("series", { movieId: seriesId, seasonId }, getSeriesOrMovie, {
    sort,
    selectedEpisodeRange,
  });

  const loaded = data?.pages.flatMap((page) => page.data) ?? [];
  const episodes = apply(loaded, (e) => e.name);
  if (sort === "name-asc" && !sortAsc)
    episodes.sort((first, second) => Number(first.series_number) - Number(second.series_number));

  return (
    <>
      <PageHeader>
        <div className="top">
          <HeaderDescription>{getOrignalNmae(seasonNo)} episodes</HeaderDescription>
          <StyledSelect
            aria-label="Sort episodes"
            onChange={(event) => {
              setSelectedEpisodeRange({ start: 1, end: Infinity }, event.target.value);
            }}
            value={sort}
          >
            <option value="name-desc">Latest episode first</option>
            <option value="name-asc">Episode number</option>
          </StyledSelect>
        </div>
        {loaded.length > 0 && <FilterDock {...dockProps} searchPlaceholder="Search episodes" />}
        {data && (
          <Group
            ascending={sort === "name-asc"}
            data={data}
            selectedEpisodeRange={selectedEpisodeRange}
            setSelectedEpisodeRange={setSelectedEpisodeRange}
          />
        )}
      </PageHeader>
      {status === "pending" || isPlaceholderData ? (
        <GridSkeleton compact />
      ) : status === "error" && !data ? (
        <CatalogState title="Couldn’t load episodes" retry={refetch} />
      ) : episodes.length === 0 && !hasNextPage ? (
        <CatalogState title={loaded.length ? "No episodes match your search" : "No episodes available"} />
      ) : (
        <MediaList>
          {episodes.map((episode) => (
            <MediaRow
              key={episode.id}
              subtitle={`${getOrignalNmae(seasonNo)} · E${episode.series_number}`}
              item={{
                title: episode.name,
                poster: episode.screenshot_uri ? portal + episode.screenshot_uri : poster,
                url: `/series/${seriesName}/${seasonNo}/play/episode-${episode.series_number}-${episode.id}`,
              }}
            />
          ))}
          {hasNextPage && (
            <Footer ref={ref}>
              <MoreButton type="button" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage
                  ? "Loading episodes…"
                  : isFetchNextPageError
                    ? "Retry loading episodes"
                    : "Load more episodes"}
              </MoreButton>
            </Footer>
          )}
        </MediaList>
      )}
    </>
  );
}

export default SeriesSeasonEpisodesList;
