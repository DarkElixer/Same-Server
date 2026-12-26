import { PiSlidersHorizontalBold, PiSortAscending } from "react-icons/pi";
import styled from "styled-components";
import { FilterBar, FilterButton, IconButton } from "../../ui/catalogStyles";
import SearchField from "../../ui/SearchField";
import { sortGroup } from "./sortGroup";
import Sheet, { SheetClose } from "../../ui/Sheet";

const Dock = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  max-width: 52rem;

  > button {
    flex: none;
    min-height: 4.8rem;
  }
`;

const Round = styled(IconButton)`
  position: relative;
  width: 4.8rem;
  height: 4.8rem;

  &[data-active]::after {
    content: "";
    position: absolute;
    top: 0.3rem;
    right: 0.3rem;
    width: 1rem;
    height: 1rem;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.accent};
  }
`;

// groups: [{ label, value, options: [[value, text], …], onChange }]; each group's first option is its default.
export function FilterSheet({ groups, onReset }) {
  const active = groups.some(({ value, options }) => value !== options[0][0]);
  return (
    <Sheet
      title="Filters"
      trigger={
        <Round
          type="button"
          aria-label={active ? "Filters, active" : "Filters"}
          data-active={active ? "" : undefined}
        >
          <PiSlidersHorizontalBold aria-hidden="true" />
        </Round>
      }
    >
      {groups.map(({ label, value, options, onChange }) => (
        <section key={label}>
          <h3>{label}</h3>
          <FilterBar role="group" aria-label={label}>
            {options.map(([key, text]) => (
              <FilterButton
                key={key}
                type="button"
                $active={key === value}
                aria-pressed={key === value}
                onClick={() => key !== value && onChange(key)}
              >
                {text}
              </FilterButton>
            ))}
          </FilterBar>
        </section>
      ))}
      <footer>
        <FilterButton type="button" disabled={!active} onClick={onReset}>
          Reset
        </FilterButton>
        <SheetClose render={<FilterButton type="button" $active />}>Show results</SheetClose>
      </footer>
    </Sheet>
  );
}

function FilterDock({
  search,
  onSearchChange,
  searchPlaceholder = "Search channels",
  sortAsc,
  onToggleSort,
  groups = onToggleSort && [sortGroup(sortAsc, onToggleSort)],
  onReset = onToggleSort,
  // Inside a sheet or menu, sort in place instead of opening another sheet.
  inline = false,
}) {
  return (
    <Dock>
      <SearchField label={searchPlaceholder} value={search} onChange={onSearchChange} />
      {inline
        ? onToggleSort && (
            <FilterButton type="button" $active={sortAsc} onClick={onToggleSort} aria-pressed={sortAsc}>
              <PiSortAscending aria-hidden="true" />
              A–Z
            </FilterButton>
          )
        : groups && <FilterSheet groups={groups} onReset={onReset} />}
    </Dock>
  );
}

export default FilterDock;
