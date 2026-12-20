import { PiSquaresFour, PiList } from "react-icons/pi";
import styled from "styled-components";
import { useSearchParams, Link } from "react-router-dom";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { useFavorites } from "../../util/favorites";
import MediaRow, { MediaList } from "../../ui/MediaRow";
import { Heading } from "../../ui/Heading";
import ListActions from "./ListActions";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { FilterBar, FilterButton, HeaderDescription } from "../../ui/catalogStyles";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "live", label: "Channels" },
  { key: "movie", label: "Movies" },
  { key: "series", label: "Series" },
];

const Library = styled(MediaList)`
  ${({ $grid }) =>
    $grid &&
    `
    grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));
    gap:2.4rem 1.4rem;
    article{position:relative;display:block;}
    article a{display:block;}
    article a>div:first-child{aspect-ratio:2/3;margin-bottom:.8rem;}
    article strong{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
    article button{position:absolute;top:.6rem;right:.6rem;background:#17121cdd;border-radius:50%;}
  `}
`;
function MyList() {
  const items = useFavorites();
  const [params, setParams] = useSearchParams();
  const grid = params.get("view") === "grid";
  const filter = params.get("type") || "all";
  const list = params.get("list") || "";
  const controls = useListControls();
  function select(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  }

  const lists = [...new Set(items.map((item) => item.list).filter(Boolean))].sort();
  // A list emptied elsewhere falls back to showing everything.
  const activeList = lists.includes(list) ? list : "";

  const visible = controls.apply(
    items.filter(
      (item) => (filter === "all" || item.type === filter) && (!activeList || item.list === activeList),
    ),
    (item) => item.title || "",
  );
  // Newest first unless A–Z is on.
  if (!controls.sortAsc) visible.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));

  return (
    <>
      <PageHeader>
        <div className="top">
          <Heading $type="display">My List</Heading>
          <FilterButton as={Link} to="/history">
            Watch history →
          </FilterButton>
        </div>
        {items.length > 0 && (
          <>
            <div className="top">
              <HeaderDescription role="status">
                {visible.length} {visible.length === 1 ? "item" : "items"} saved on this device
              </HeaderDescription>
              <FilterButton
                aria-label={grid ? "List view" : "Grid view"}
                onClick={() => select("view", grid ? "" : "grid")}
              >
                {grid ? <PiList size={20} /> : <PiSquaresFour size={20} />}
              </FilterButton>
            </div>
            <FilterBar role="group" aria-label="Saved item type">
              {FILTERS.map(({ key, label }) => (
                <FilterButton
                  key={key}
                  type="button"
                  $active={filter === key}
                  aria-pressed={filter === key}
                  onClick={() => select("type", key)}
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
                    key={name}
                    type="button"
                    $active={activeList === name}
                    aria-pressed={activeList === name}
                    onClick={() => select("list", name)}
                  >
                    {name || "All lists"}
                  </FilterButton>
                ))}
              </FilterBar>
            )}
          </>
        )}
      </PageHeader>
      {visible.length > 0 ? (
        <Library $grid={grid}>
          {visible.map((item) => (
            <MediaRow
              key={item.id}
              item={item}
              subtitle={[
                item.type === "live" ? "Live TV" : item.type === "movie" ? "Movie" : "Series",
                item.list,
              ]
                .filter(Boolean)
                .join(" · ")}
            >
              <ListActions item={item} lists={lists} />
            </MediaRow>
          ))}
        </Library>
      ) : items.length ? (
        <CatalogState title="No matching items" to="/my-list" actionLabel="Reset filters" />
      ) : (
        <CatalogState
          title="Your list is empty"
          description="Use the heart or My List to save titles. You can also organize them into custom lists."
          to="/vod/categories"
          actionLabel="Browse movies & series"
        />
      )}
    </>
  );
}

export default MyList;
