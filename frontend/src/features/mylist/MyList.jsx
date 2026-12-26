import { PiClockCounterClockwiseBold } from "react-icons/pi";
import styled from "styled-components";
import { useSearchParams, Link } from "react-router-dom";
import { useListControls } from "../../hooks/useListControls";
import FilterDock from "../live/FilterDock";
import { sortGroup } from "../live/sortGroup";
import { useFavorites } from "../../util/favorites";
import MediaRow, { MediaList } from "../../ui/MediaRow";
import { Heading } from "../../ui/Heading";
import ListActions from "./ListActions";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { IconButton, ResultLine } from "../../ui/catalogStyles";
import Segmented from "../../ui/Segmented";

const FILTERS = [
  ["all", "All"],
  ["live", "Channels"],
  ["movie", "Movies"],
  ["series", "Series"],
];

const Library = styled(MediaList)`
  ${({ $grid }) =>
    $grid &&
    `
    grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));
    gap:1.2rem;
    article{position:relative;display:block;}
    article a{display:block;}
    article a>div:first-child{aspect-ratio:2/3;margin-bottom:1rem;}
    article strong{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
    article>button{position:absolute;top:1.4rem;right:1.4rem;background:var(--scrim);border-radius:50%;}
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
          <IconButton as={Link} viewTransition to="/history" aria-label="Watch history" title="Watch history">
            <PiClockCounterClockwiseBold aria-hidden="true" />
          </IconButton>
        </div>
        {items.length > 0 && (
          <>
            <Segmented
              label="Saved item type"
              options={FILTERS}
              value={filter}
              onChange={(key) => select("type", key)}
            />
            <FilterDock
              {...controls.dockProps}
              searchPlaceholder="Search saved items"
              groups={[
                sortGroup(controls.sortAsc, controls.dockProps.onToggleSort, "Newest first"),
                ...(lists.length
                  ? [
                      {
                        label: "List",
                        value: activeList,
                        options: [["", "All lists"], ...lists.map((name) => [name, name])],
                        onChange: (name) => select("list", name),
                      },
                    ]
                  : []),
                {
                  label: "View",
                  value: grid ? "grid" : "",
                  options: [["", "Rows"], ["grid", "Posters"]],
                  onChange: (view) => select("view", view),
                },
              ]}
              onReset={() => {
                const next = new URLSearchParams(params);
                for (const key of ["sort", "list", "view"]) next.delete(key);
                setParams(next, { replace: true, preventScrollReset: true });
              }}
            />
            <ResultLine>
              <span role="status">
                {visible.length} {visible.length === 1 ? "item" : "items"}
                {activeList && ` in ${activeList}`}
              </span>
              <span>{controls.sortAsc ? "A–Z" : "Newest first"}</span>
            </ResultLine>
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
        <CatalogState title="No matching items" to="/my-list" actionLabel="Clear all" />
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
