import { useParams } from "react-router-dom";
import { PiArrowLeft } from "react-icons/pi";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { useInfiniteScrolling } from "../../hooks/useInfiniteScrolling";
import { getOrignalNmae, replaceSpecialChars } from "../../util/helper";
import { getAllCategoriesChannel } from "../../services/apiIptv";
import { Heading } from "../../ui/Heading";
import { GridBox } from "../../ui/GridBox";
import { Footer } from "../../ui/Footer";
import { portal } from "../../constants/servicesConstants";
import GridSkeleton from "../../ui/GridSkeleton";
import CatalogCard from "../../ui/CatalogCard";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { BackLink, MoreButton } from "../../ui/catalogStyles";

function renderSeries(series) {
  const isMovie = series.is_series === "0";
  const title = replaceSpecialChars(series.name);

  return (
    <CatalogCard key={series.id} item={{
      id: `vod-${series.id}`,
      type: isMovie ? "movie" : "series",
      title: series.name,
      poster: series.screenshot_uri ? `${portal}${series.screenshot_uri}` : undefined,
      url: isMovie ? `/movie/play/${title}-${series.id}` : `/series/${title}-${series.screenshots}-${series.id}`,
    }} />
  );
}

function VodCategoriesItem() {
  const { categoryId } = useParams();
  const categoryIdFromURL = categoryId.split("-").pop();
  const controls = useListControls();
  const {
    ref, data, isFetchingNextPage, status, hasNextPage, fetchNextPage, refetch, isFetchNextPageError,
  } = useInfiniteScrolling("vod", categoryIdFromURL, getAllCategoriesChannel, {
    autoLoad: !controls.isFiltering,
    loadAll: controls.isFiltering,
  });
  const allTitles = data?.pages.flatMap((group) => group.data) ?? [];
  const titles = controls.apply(allTitles, (t) => t.name);

  return (
    <>
      <PageHeader>
        <BackLink to="/vod/categories">
          <PiArrowLeft aria-hidden="true" /> Movies &amp; Series
        </BackLink>
        <Heading $type="display">{getOrignalNmae(categoryId)}</Heading>
        {allTitles.length > 0 && <FilterDock {...controls.dockProps} searchPlaceholder="Search titles" />}
      </PageHeader>
      {status === "pending" ? <GridSkeleton /> :
        status === "error" && !data ? <CatalogState title="Couldn’t load this genre" retry={refetch} /> :
        !titles.length && !hasNextPage ? <CatalogState title={allTitles.length ? "No titles match your search" : "No titles in this genre"} /> :
        <GridBox>
          {titles.map(renderSeries)}
          {hasNextPage && !controls.isFiltering && (
            <Footer ref={ref}>
              <MoreButton type="button" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage ? "Loading titles…" : isFetchNextPageError ? "Retry loading titles" : "Load more titles"}
              </MoreButton>
            </Footer>
          )}
        </GridBox>}
    </>
  );
}

export default VodCategoriesItem;
