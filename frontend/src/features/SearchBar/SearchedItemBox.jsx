import { useEffect, useState } from "react";
import { PiClockBold, PiMagnifyingGlassMinus } from "react-icons/pi";
import { useNavigation, useSearchParams } from "react-router-dom";
import styled from "styled-components";
import { useDebounce } from "../../hooks/useDebounce";
import { useInfiniteScrolling } from "../../hooks/useInfiniteScrolling";
import { getVodItemBySearch } from "../../services/apiVod";
import CatalogCard from "../../ui/CatalogCard";
import CatalogState from "../../ui/CatalogState";
import { FilterBar, FilterButton, MoreButton, ResultLine } from "../../ui/catalogStyles";
import { Footer } from "../../ui/Footer";
import { GridBox } from "../../ui/GridBox";
import GridSkeleton from "../../ui/GridSkeleton";
import PageHeader from "../../ui/PageHeader";
import { BackButton, ScreenBar, TextButton } from "../../ui/ScreenHeader";
import SearchField from "../../ui/SearchField";
import Segmented from "../../ui/Segmented";
import { catalogItem } from "../../util/catalog";
import { clearRecentSearches, getRecentSearches, recordSearch } from "../../util/recentSearches";
import VodRow from "../homepage/VodRow";
import { FilterSheet } from "../live/FilterDock";
import { sortGroup } from "../live/sortGroup";

const TYPES = [
  ["all", "All"],
  ["movie", "Movies"],
  ["series", "Series"],
];

const HiddenTitle = styled.h1`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
`;

const RecentHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;

  h2 {
    font-size: 1.4rem;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

function matchesType(item, type) {
  if (type === "all") return true;
  return (String(item.is_series) === "0") === (type === "movie");
}

function SearchedItemBox() {
  const [params, setParams] = useSearchParams();
  const leaving = useNavigation().state !== "idle";
  const [input, setInput] = useState(() => params.get("q") ?? "");
  const [recent, setRecent] = useState(getRecentSearches);
  const term = input.trim();
  const settled = useDebounce(term, 300);
  // Clearing the field empties the page at once; only typing waits.
  const query = term && settled;
  const type = TYPES.find(([key]) => key === params.get("type"))?.[0] ?? "all";
  const sortAsc = params.get("sort") === "az";

  function update(changes) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true, preventScrollReset: true });
  }

  // The address keeps the search, so Back from a title returns to these results.
  useEffect(() => {
    // Replacing the address now would cancel a title that is already opening.
    if (!leaving && query !== (params.get("q") ?? "")) update({ q: query });
  });

  const { ref, data, isFetchingNextPage, status, hasNextPage, fetchNextPage, refetch, isFetchNextPageError } =
    useInfiniteScrolling("vod", query, getVodItemBySearch, {
      enabled: Boolean(query),
      key: "vodSearch",
      autoLoad: !sortAsc && type === "all",
    });

  const items = data?.pages.flatMap((page) => page.data) ?? [];
  const matches = items.filter((item) => matchesType(item, type));
  if (sortAsc) matches.sort((a, b) => a.name.localeCompare(b.name));
  const total = type === "all" ? Number(data?.pages[0].total_items) || matches.length : matches.length;
  const pending = Boolean(term) && (term !== settled || status === "pending");

  function remember() {
    recordSearch(term);
    setRecent(getRecentSearches());
  }

  return (
    <>
      <HiddenTitle>Search movies and series</HiddenTitle>
      <ScreenBar
        as="form"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          remember();
          // Puts the phone keyboard away so the results are visible.
          document.activeElement.blur();
        }}
      >
        <BackButton />
        <SearchField
          data-search-page
          data-start
          label="Search movies and series"
          placeholder="Movies, series"
          value={input}
          onChange={setInput}
          autoFocus={!input}
          autoComplete="off"
        />
        <FilterSheet
          groups={[sortGroup(sortAsc, () => update({ sort: sortAsc ? "" : "az" }), "Best match")]}
          onReset={() => update({ sort: "" })}
        />
      </ScreenBar>
      <PageHeader>
        <Segmented
          label="Title type"
          options={TYPES}
          value={type}
          onChange={(key) => update({ type: key === "all" ? "" : key })}
        />
        {!term && recent.length > 0 && (
          <section data-reveal="">
            <RecentHeader>
              <h2>Recent</h2>
              <TextButton
                type="button"
                aria-label="Clear recent searches"
                onClick={() => {
                  clearRecentSearches();
                  setRecent([]);
                }}
              >
                Clear
              </TextButton>
            </RecentHeader>
            <FilterBar>
              {recent.map((text) => (
                <FilterButton key={text} type="button" aria-label={`Search ${text}`} onClick={() => setInput(text)}>
                  <PiClockBold aria-hidden="true" /> {text}
                </FilterButton>
              ))}
            </FilterBar>
          </section>
        )}
        {!pending && matches.length > 0 && (
          <ResultLine>
            <span role="status">
              {total} {total === 1 ? "title" : "titles"}
              {type !== "all" && hasNextPage && " so far"}
            </span>
            <span>{sortAsc ? "A–Z" : "Best match"}</span>
          </ResultLine>
        )}
      </PageHeader>

      {!term && <VodRow title="Newly added" categoryId="*" mode={type === "all" ? undefined : type} />}
      {pending && <GridSkeleton />}
      {!pending && term && status === "error" && !data && (
        <CatalogState title="Search is temporarily unavailable" retry={refetch} />
      )}
      {!pending && term && data && matches.length === 0 && (
        <CatalogState
          icon={<PiMagnifyingGlassMinus />}
          title="No titles match"
          description={
            hasNextPage
              ? `Nothing for “${term}” in the titles loaded so far.`
              : `Nothing for “${term}”${type === "all" ? "" : " in this filter"}. Try a different title.`
          }
          actionLabel="Clear all"
          onAction={() => {
            setInput("");
            update({ q: "", type: "", sort: "" });
          }}
        />
      )}
      {!pending && term && data && (matches.length > 0 || hasNextPage) && (
        <GridBox onClickCapture={(event) => event.target.closest("a") && remember()}>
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
