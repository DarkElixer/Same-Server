import { useState } from "react";
import { Link } from "react-router-dom";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { useFavorites, setFavoriteList } from "../../util/favorites";
import { GridBox } from "../../ui/GridBox";
import { Heading } from "../../ui/Heading";
import CatalogCard from "../../ui/CatalogCard";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { FilterBar, FilterButton, HeaderDescription } from "../../ui/catalogStyles";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "live", label: "Channels" },
  { key: "movie", label: "Movies" },
  { key: "series", label: "Series" },
];

function MyList() {
  const items = useFavorites();
  const [filter, setFilter] = useState("all");
  const controls = useListControls();
  const [list, setList] = useState("");

  const lists = [...new Set(items.map((item) => item.list).filter(Boolean))].sort();
  // A list emptied elsewhere falls back to showing everything.
  const activeList = lists.includes(list) ? list : "";

  function moveTo(item, value) {
    if (value !== "__new") return setFavoriteList(item.id, value);
    const name = window.prompt("New list name")?.trim();
    if (name) setFavoriteList(item.id, name);
  }

  const visible = controls.apply(
    items.filter((item) => (filter === "all" || item.type === filter) && (!activeList || item.list === activeList)),
    (item) => item.title || "",
  );
  // Newest first unless A–Z is on.
  if (!controls.sortAsc) visible.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));

  return (
    <>
      <PageHeader>
        <Heading $type="display">My List</Heading>
        {items.length > 0 && (
          <>
            <HeaderDescription role="status">{visible.length} saved {visible.length === 1 ? "item" : "items"}</HeaderDescription>
            <FilterBar role="group" aria-label="Saved item type">
              {FILTERS.map(({ key, label }) => (
                <FilterButton
                  key={key}
                  type="button"
                  $active={filter === key}
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                >
                  {label}
                </FilterButton>
              ))}
            </FilterBar>
            <FilterDock {...controls.dockProps} searchPlaceholder="Search saved items" />
            {lists.length > 0 && (
              <FilterBar role="group" aria-label="Custom lists">
                {["", ...lists].map((name) => (
                  <FilterButton
                    key={name || "all"}
                    type="button"
                    $active={activeList === name}
                    aria-pressed={activeList === name}
                    onClick={() => setList(name)}
                  >
                    {name || "All lists"}
                  </FilterButton>
                ))}
              </FilterBar>
            )}
          </>
        )}
        <HeaderDescription><Link to="/history">Watch history →</Link></HeaderDescription>
      </PageHeader>
      {visible.length > 0 ? (
        <GridBox>
          {visible.map((item) => (
            <div key={item.id}>
              <CatalogCard item={item} />
              <select
                aria-label={`List for ${item.title}`}
                value={item.list || ""}
                onChange={(e) => moveTo(item, e.target.value)}
              >
                <option value="">Saved</option>
                {lists.map((name) => <option key={name} value={name}>{name}</option>)}
                <option value="__new">New list…</option>
              </select>
            </div>
          ))}
        </GridBox>
      ) : items.length ? (
        <CatalogState title="Nothing saved in this category" description="Choose All to see your full list." />
      ) : (
        <CatalogState
          title="Your list is empty"
          description="Save a movie, series, or channel with the heart button and it will appear here."
          to="/vod/categories"
          actionLabel="Browse movies & series"
        />
      )}
    </>
  );
}

export default MyList;
