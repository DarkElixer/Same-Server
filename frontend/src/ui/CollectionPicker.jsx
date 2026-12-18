import { Dialog } from "@base-ui/react/dialog";
import { useState } from "react";
import { PiSquaresFour, PiX } from "react-icons/pi";
import styled from "styled-components";
import { pill } from "../styles/mixins";
import CategoryList from "./CategoryList";
import FilterDock from "../features/live/FilterDock";

const Trigger = styled.button`
  ${pill} min-height:4.4rem;
  color: inherit;
  svg {
    font-size: 1.9rem;
    color: #ffc6e6;
  }
`;
const Shade = styled(Dialog.Backdrop)`
  position: fixed;
  inset: 0;
  background: #090510b8;
  z-index: 2000;
`;
const Sheet = styled(Dialog.Popup)`
  position: fixed;
  z-index: 2001;
  right: 0;
  top: 0;
  bottom: 0;
  background: #1b1421;
  width: min(100%, 46rem);
  overflow: auto;
  --page-px: 2rem;
  header {
    position: sticky;
    top: 0;
    background: #1b1421;
    z-index: 1;
    padding: 2rem;
  }
  header > div:first-child {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1.6rem;
  }
  h2 {
    font-size: 2.3rem;
  }
  ul {
    margin-top: 0;
  }
  li a {
    min-height: 5.8rem;
  }
  p {
    padding: 2rem;
  }
  @media (max-width: 600px) {
    top: 10svh;
    border-radius: 2.4rem 2.4rem 0 0;
    padding-bottom: env(safe-area-inset-bottom);
  }
`;
export default function CollectionPicker({ items, live = false }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(false);
  const label = live ? "All categories" : "All genres";
  const visible = items.filter((item) => item.title.toLowerCase().includes(search.trim().toLowerCase()));
  if (sort) visible.sort((a, b) => a.title.localeCompare(b.title));
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<Trigger />}>
        <PiSquaresFour />
        {label}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Shade />
        <Sheet>
          <header>
            <div>
              <Dialog.Title>{label}</Dialog.Title>
              <Dialog.Close render={<Trigger />} aria-label="Close">
                <PiX />
              </Dialog.Close>
            </div>
            <FilterDock
              search={search}
              onSearchChange={setSearch}
              sortAsc={sort}
              onToggleSort={() => setSort(!sort)}
              searchPlaceholder={live ? "Search categories" : "Search genres"}
            />
          </header>
          {visible.length ? (
            <CategoryList items={visible} live={live} />
          ) : (
            <p>No matches. Try a different name.</p>
          )}
        </Sheet>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
