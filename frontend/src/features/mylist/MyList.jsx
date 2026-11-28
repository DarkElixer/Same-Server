import { useEffect, useState } from "react";
import { getFavorites } from "../../util/favorites";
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
  const [items, setItems] = useState(getFavorites);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    function refresh() {
      setItems(getFavorites());
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  function handleToggle() {
    setItems(getFavorites());
  }

  const visible = items.filter((item) => filter === "all" || item.type === filter);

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
          </>
        )}
      </PageHeader>
      {visible.length > 0 ? (
        <GridBox>
          {visible.map((item) => <CatalogCard key={item.id} item={item} onToggle={handleToggle} />)}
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
