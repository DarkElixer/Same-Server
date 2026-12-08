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
import GridSkeleton from "../../ui/GridSkeleton";
import Image from "../../ui/Image";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { BackLink, HeaderDescription, MoreButton } from "../../ui/catalogStyles";

function SeriesSeasonsList() {
  const totalItems = useRef(0);
  const { query, sortAsc, apply, dockProps } = useListControls();
  const [sort, setSort] = useState("name-desc");
  const { seriesName } = useParams();
  const [screenshot, seriesId] = seriesName.split("-").slice(-2);
  const seriesTitle = getOrignalNmae(seriesName.slice(0, seriesName.lastIndexOf("-")));
  const {
    ref, data, isFetchingNextPage, status, hasNextPage, fetchNextPage, refetch, isFetchNextPageError,
  } = useInfiniteSeriesScrolling("series", { movieId: seriesId, total_items: totalItems.current }, getSeriesOrMovie, { sort });
  totalItems.current = data?.pages[0]?.total_items ?? 0;
  const loaded = data?.pages.flatMap((page) => page.data) ?? [];
  const seasons = apply(loaded, (s) => s.name);

  if (sort === "name-asc" && !sortAsc) seasons.sort((first, second) => Number(first.season_number) - Number(second.season_number));

  return (
    <>
      <PageHeader>
        <BackLink to="/vod/categories"><PiArrowLeft aria-hidden="true" /> Movies &amp; Series</BackLink>
        <Heading $type="display">{seriesTitle}</Heading>
        <div className="top">
          <HeaderDescription>Choose a season</HeaderDescription>
          <StyledSelect aria-label="Sort seasons" onChange={(event) => setSort(event.target.value)} value={sort}>
            <option value="name-desc">Latest season first</option>
            <option value="name-asc">Season number</option>
          </StyledSelect>
        </div>
        {loaded.length > 0 && (
          <FilterDock {...dockProps} searchPlaceholder="Search seasons" />
        )}
      </PageHeader>
      {status === "pending" ? <GridSkeleton /> :
        status === "error" && !data ? <CatalogState title="Couldn’t load seasons" retry={refetch} /> :
        seasons.length === 0 && !hasNextPage ? <CatalogState title={loaded.length ? "No seasons match your search" : "No seasons available"} /> :
        <GridBox>
          {seasons.map((season) => (
            <Box key={season.id} to={`season-${season.season_number}-${season.id}`}>
              <Image src={screenshot ? `${portal}/stalker_portal/screenshots/${preLen(screenshot)}` : undefined} />
              <p>{season.name}</p>
            </Box>
          ))}
          {hasNextPage && !query && (
            <Footer ref={ref}>
              <MoreButton type="button" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage ? "Loading seasons…" : isFetchNextPageError ? "Retry loading seasons" : "Load more seasons"}
              </MoreButton>
            </Footer>
          )}
        </GridBox>}
    </>
  );
}

export default SeriesSeasonsList;
