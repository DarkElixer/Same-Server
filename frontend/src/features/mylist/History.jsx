import { useState } from "react";
import { Link } from "react-router-dom";
import { recordHistory, getHistory, clearHistory, removeHistory } from "../../util/history";
import MediaRow, { MediaList } from "../../ui/MediaRow";
import { Heading } from "../../ui/Heading";
import { PiX } from "react-icons/pi";

import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { FilterBar, FilterButton, HeaderDescription } from "../../ui/catalogStyles";

function History() {
  const [removed, setRemoved] = useState(null);
  const [items, setItems] = useState(getHistory);

  return (
    <>
      <PageHeader>
        <div className="top">
          <Heading $type="display">History</Heading>
          <FilterButton as={Link} to="/my-list">
            My List
          </FilterButton>
        </div>
        {items.length > 0 && (
          <>
            <HeaderDescription>{items.length} recently watched on this device</HeaderDescription>
            <FilterBar>
              <FilterButton
                type="button"
                onClick={() => {
                  if (
                    !window.confirm(
                      "Clear watch history on this device? Continue Watching will keep your progress.",
                    )
                  )
                    return;
                  setRemoved(null);
                  clearHistory();
                  setItems([]);
                }}
              >
                Clear history
              </FilterButton>
            </FilterBar>
          </>
        )}
        {removed && (
          <FilterButton
            type="button"
            onClick={() => {
              recordHistory(removed);
              setItems(getHistory());
              setRemoved(null);
            }}
            aria-label={`Undo removal of ${removed.title}`}
          >
            Undo removal
          </FilterButton>
        )}
      </PageHeader>
      {items.length ? (
        <MediaList>
          {items.map((item) => (
            <MediaRow key={item.url} item={item} subtitle={new Date(item.watchedAt).toLocaleDateString()}>
              <button
                aria-label={`Remove ${item.title} from history`}
                onClick={() => {
                  setRemoved(item);
                  removeHistory(item.url);
                  setItems(getHistory());
                }}
              >
                <PiX />
              </button>
            </MediaRow>
          ))}
        </MediaList>
      ) : (
        <CatalogState
          title="No watch history yet"
          description="Movies, episodes and live channels appear here. Resume unfinished titles from Continue Watching on Home."
          to="/vod/categories"
          actionLabel="Browse movies & series"
        />
      )}
    </>
  );
}

export default History;
