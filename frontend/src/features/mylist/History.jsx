import { useEffect, useState } from "react";
import { recordHistory, getHistory, clearHistory, removeHistory } from "../../util/history";
import MediaRow, { MediaList } from "../../ui/MediaRow";
import { PiClockCounterClockwise, PiXBold } from "react-icons/pi";

import CatalogState from "../../ui/CatalogState";
import ScreenHeader, { TextButton } from "../../ui/ScreenHeader";
import Sheet, { SheetClose } from "../../ui/Sheet";
import { Toast } from "../../ui/Connection";
import { FilterButton } from "../../ui/catalogStyles";

function History() {
  const [removed, setRemoved] = useState(null);
  const [items, setItems] = useState(getHistory);
  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(null), 9000);
    return () => clearTimeout(timer);
  }, [removed]);

  return (
    <>
      <ScreenHeader title="History" fallback="/my-list">
        {items.length > 0 && (
          <Sheet title="Clear watch history?" trigger={<TextButton type="button">Clear</TextButton>}>
            <p>This removes {items.length === 1 ? "1 title" : `${items.length} titles`} from this device. Continue Watching keeps your progress.</p>
            <footer>
              <SheetClose render={<FilterButton type="button" />}>Cancel</SheetClose>
              <SheetClose
                render={<FilterButton type="button" $active />}
                onClick={() => {
                  setRemoved(null);
                  clearHistory();
                  setItems([]);
                }}
              >
                Clear history
              </SheetClose>
            </footer>
          </Sheet>
        )}
      </ScreenHeader>
      {removed && (
        <Toast>
          Removed from history
          <button
            type="button"
            aria-label={`Undo removal of ${removed.title}`}
            onClick={() => {
              recordHistory(removed);
              setItems(getHistory());
              setRemoved(null);
            }}
          >
            Undo
          </button>
        </Toast>
      )}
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
                <PiXBold />
              </button>
            </MediaRow>
          ))}
        </MediaList>
      ) : (
        <CatalogState
          icon={<PiClockCounterClockwise />}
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
