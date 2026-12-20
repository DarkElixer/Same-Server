import { useState } from "react";
import { FilterSkeleton } from "../../ui/PageSkeletons";
import { useSearchParams } from "react-router-dom";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { useInfiniteScrolling } from "../../hooks/useInfiniteScrolling";
import { getVodItemBySearch } from "../../services/apiVod";
import { GridBox } from "../../ui/GridBox";
import { Heading } from "../../ui/Heading";
import { Footer } from "../../ui/Footer";
import GridSkeleton from "../../ui/GridSkeleton";
import { catalogItem } from "../../util/catalog";
import CatalogCard from "../../ui/CatalogCard";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { FilterBar, FilterButton, HeaderDescription, MoreButton } from "../../ui/catalogStyles";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "movie", label: "Movies" },
  { key: "series", label: "Series" },
];

function matchesFilter(item, filter) {
  if (filter === "movie") return String(item.is_series) === "0";
  if (filter === "series") return String(item.is_series) !== "0";
  return true;
}

function SearchedItemBox() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const filter = FILTERS.find(({ key }) => key === searchParams.get("type"))?.key ?? "all";
  const controls = useListControls();
  const [refining, setRefining] = useState(false);
  const expanded = refining || controls.isFiltering;
  function setExpanded(next) {
    setRefining(next);
    if (!next && controls.isFiltering) {
      const params = new URLSearchParams({ q: query });
      if (filter !== "all") params.set("type", filter);
      setSearchParams(params, { replace: true, preventScrollReset: true });
    }
  }
  const { ref, data, isFetchingNextPage, status, hasNextPage, fetchNextPage, refetch, isFetchNextPageError } =
    useInfiniteScrolling("vod", query, getVodItemBySearch, {
      enabled: Boolean(query),
      key: "vodSearch",
      autoLoad: !controls.isFiltering && filter === "all",
    });

  const items = data?.pages.flatMap((page) => page.data) ?? [];
  const matches = controls.apply(
    items.filter((item) => matchesFilter(item, filter)),
    (item) => item.name,
  );

  return (
    <>
      <PageHeader>
        <Heading $type="display">{query ? `Results for “${query}”` : "Search"}</Heading>
        {query && status === "pending" && <FilterSkeleton count types />}
        {items.length > 0 && (
          <>
            <HeaderDescription role="status">
              {filter !== "all" || controls.isFiltering
                ? `${matches.length} matches${hasNextPage ? " in loaded titles" : ""}`
                : Number(data.pages[0].total_items) === 1
                  ? "1 result"
                  : `${data.pages[0].total_items} results`}
            </HeaderDescription>
            <FilterBar role="group" aria-label="Title type">
              {FILTERS.map(({ key, label }) => (
                <FilterButton
                  key={key}
                  type="button"
                  $active={filter === key}
                  aria-pressed={filter === key}
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    if (key === "all") next.delete("type");
                    else next.set("type", key);
                    setSearchParams(next, { replace: true, preventScrollReset: true });
                  }}
                >
                  {label}
                </FilterButton>
              ))}
              <FilterButton
                type="button"
                aria-expanded={expanded}
                $active={expanded}
                onClick={() => setExpanded(!expanded)}
              >
                Refine
              </FilterButton>
            </FilterBar>
            {expanded && <FilterDock {...controls.dockProps} searchPlaceholder="Narrow these results" />}
          </>
        )}
      </PageHeader>

      {!query && <CatalogState title="Find a movie or series" description="Use Search to enter a title." />}
      {query && status === "pending" && <GridSkeleton />}
      {query && status === "error" && !data && (
        <CatalogState title="Search is temporarily unavailable" retry={refetch} />
      )}
      {data && matches.length === 0 && (
        <CatalogState
          title={items.length ? "No results in this filter" : "No titles found"}
          description={
            hasNextPage
              ? "More results may be available on the next page."
              : "Try a different title or change the filter."
          }
        />
      )}
      {data && (matches.length > 0 || hasNextPage) && (
        <GridBox>
          {matches.map((item) => (
            <CatalogCard key={item.id} item={catalogItem(item)} />
          ))}
          {hasNextPage && (
            <Footer ref={ref}>
              <MoreButton type="button" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                {isFetchingNextPage
                  ? "Loading results…"
                  : isFetchNextPageError
                    ? "Retry loading results"
                    : "Load more results"}
              </MoreButton>
            </Footer>
          )}
        </GridBox>
      )}
    </>
  );
}

export default SearchedItemBox;
