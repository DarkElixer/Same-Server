import { useState } from "react";
import { Link } from "react-router-dom";
import { getHistory, clearHistory, removeHistory } from "../../util/history";
import MediaRow, { MediaList } from "../../ui/MediaRow";
import { Heading } from "../../ui/Heading";
import { PiX } from "react-icons/pi";

import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { FilterBar, FilterButton, HeaderDescription } from "../../ui/catalogStyles";

function History() {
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
                  clearHistory();
                  setItems([]);
                }}
              >
                Clear history
              </FilterButton>
            </FilterBar>
          </>
        )}
      </PageHeader>
      {items.length ? (
        <MediaList>
          {items.map((item) => (
            <MediaRow key={item.url} item={item} subtitle={new Date(item.watchedAt).toLocaleDateString()}>
              <button
                aria-label={`Remove ${item.title} from history`}
                onClick={() => {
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
          description="Things you watch will show up here."
          to="/vod/categories"
          actionLabel="Browse movies & series"
        />
      )}
    </>
  );
}

export default History;
