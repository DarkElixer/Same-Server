import { Link } from "react-router-dom";
import { useMobileSheet } from "./useMobileSheet";
import { MobileSheet } from "./MobileSheet";
import { Dialog } from "@base-ui/react/dialog";
import { useState } from "react";
import { PiSquaresFour, PiX } from "react-icons/pi";
import styled from "styled-components";
import { fadeIn, pill, swapIn } from "../styles/mixins";
import CategoryList from "./CategoryList";
import FilterDock from "../features/live/FilterDock";

const Trigger = styled.button`
  ${pill}
  svg {
    font-size: 1.9rem;
    color: ${({ theme }) => theme.colors.accentSoft};
  }
`;
const Shade = styled(Dialog.Backdrop)`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  ${fadeIn}
  z-index: 2000;
`;
const Sheet = styled(Dialog.Popup)`
  position: fixed;
  z-index: 2001;
  right: 0;
  top: 0;
  bottom: 0;
  --from: 4rem 0;
  ${swapIn}
  background: var(--bg);
  border-radius: 2.6rem 0 0 2.6rem;
  width: min(100%, 46rem);
  overflow: auto;
  --page-px: 2rem;
  header {
    position: sticky;
    top: 0;
    background: var(--bg);
    z-index: 1;
    padding: 2rem;
  }
  &:not([data-sheet-body]) header > div:first-child {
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
  > a {
    display: flex;
    min-height: 4.8rem;
    align-items: center;
    color: var(--on-tint);
    font-weight: 700;
  }
  &[data-sheet-body] {
    position: static;
    width: 100%;
    background: transparent;
    --page-px: 0px;
    header {
      padding: 0.8rem 0;
      background: var(--bg);
    }
  }
  @media (max-width: 600px) {
    top: 10svh;
    border-radius: 2.4rem 2.4rem 0 0;
    padding-bottom: env(safe-area-inset-bottom);
  }
`;
export default function CollectionPicker({
  items,
  live = false,
  trigger: customTrigger,
  open,
  onOpenChange,
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(false);
  const label = live ? "All categories" : "All genres";
  const visible = items.filter((item) => item.title.toLowerCase().includes(search.trim().toLowerCase()));
  if (sort) visible.sort((a, b) => a.title.localeCompare(b.title));
  const mobile = useMobileSheet();
  const trigger = (
    <Trigger>
      <PiSquaresFour />
      {label}
    </Trigger>
  );
  const filters = (
    <FilterDock
      inline
      search={search}
      onSearchChange={setSearch}
      sortAsc={sort}
      onToggleSort={() => setSort(!sort)}
      searchPlaceholder={live ? "Search categories" : "Search genres"}
    />
  );
  const content = visible.length ? (
    <CategoryList items={visible} live={live} />
  ) : (
    <p>No matches. Try a different name.</p>
  );
  if (mobile)
    return (
      <MobileSheet label={label} trigger={customTrigger || trigger} open={open} onOpenChange={onOpenChange}>
        <Sheet as="div" data-sheet-body="">
          <header>{filters}</header>
          {customTrigger && <Link to="/vod/categories">Browse all languages and genres</Link>}
          {content}
        </Sheet>
      </MobileSheet>
    );
  return (
    <Dialog.Root>
      <Dialog.Trigger render={trigger} />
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
            {filters}
          </header>
          {content}
        </Sheet>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
