import { FilterSkeleton } from "../../ui/PageSkeletons";
import { useParams } from "react-router-dom";
import { PiArrowLeft } from "react-icons/pi";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { useInfiniteScrolling } from "../../hooks/useInfiniteScrolling";
import { getOrignalNmae } from "../../util/helper";
import { getAllCategoriesChannel } from "../../services/apiIptv";
import { Heading } from "../../ui/Heading";
import { GridBox } from "../../ui/GridBox";
import { Footer } from "../../ui/Footer";
import { catalogItem } from "../../util/catalog";
import GridSkeleton from "../../ui/GridSkeleton";
import CatalogCard from "../../ui/CatalogCard";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { BackLink, MoreButton } from "../../ui/catalogStyles";

function renderSeries(series) {
  return <CatalogCard key={series.id} item={catalogItem(series)} />;
}

function VodCategoriesItem() {
  const { categoryId } = useParams();
  const categoryIdFromURL = categoryId.split("-").pop();
  const controls = useListControls();
  const {
    ref, data, isFetchingNextPage, status, hasNextPage, fetchNextPage, refetch, isFetchNextPageError,
  } = useInfiniteScrolling("vod", categoryIdFromURL, getAllCategoriesChannel, {
    autoLoad: !controls.isFiltering,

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
        {status === "pending" && <FilterSkeleton />}
        {allTitles.length > 0 && <FilterDock {...controls.dockProps} searchPlaceholder="Search titles" />}
        {controls.isFiltering && hasNextPage && <p role="status">{titles.length} matches in loaded titles</p>}
      </PageHeader>
      {status === "pending" ? <GridSkeleton /> :
        status === "error" && !data ? <CatalogState title="Couldn’t load this genre" retry={refetch} /> :
        !titles.length && !hasNextPage ? <CatalogState title={allTitles.length ? "No titles match your search" : "No titles in this genre"} /> :
        <GridBox>
          {titles.map(renderSeries)}
          {hasNextPage && (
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
