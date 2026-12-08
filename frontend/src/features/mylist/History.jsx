import { useState } from "react";
import { Link } from "react-router-dom";
import { getHistory, clearHistory, removeHistory } from "../../util/history";
import { GridBox } from "../../ui/GridBox";
import { Heading } from "../../ui/Heading";
import { Box } from "../../ui/Box";
import Image from "../../ui/Image";
import CatalogState from "../../ui/CatalogState";
import PageHeader from "../../ui/PageHeader";
import { FilterBar, FilterButton, HeaderDescription } from "../../ui/catalogStyles";

function History() {
  const [items, setItems] = useState(getHistory);

  return (
    <>
      <PageHeader>
        <Heading $type="display">History</Heading>
        {items.length > 0 && (
          <>
            <HeaderDescription>{items.length} recently watched</HeaderDescription>
            <FilterBar>
              <FilterButton type="button" onClick={() => { clearHistory(); setItems([]); }}>
                Clear history
              </FilterButton>
            </FilterBar>
          </>
        )}
      </PageHeader>
      {items.length ? (
        <GridBox>
          {items.map((item) => (
            <div key={item.url}>
              <Box as="article" $variant={item.type === "live" ? "small" : undefined}>
                <Link to={item.url} style={{ position: "absolute", inset: 0 }}>
                  <Image variant={item.type === "live" ? "small" : undefined} src={item.poster} altText="" />
                  <p>{item.title}</p>
                </Link>
              </Box>
              <FilterButton
                type="button"
                aria-label={`Remove ${item.title} from history`}
                onClick={() => { removeHistory(item.url); setItems(getHistory()); }}
              >
                Remove
              </FilterButton>
            </div>
          ))}
        </GridBox>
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
