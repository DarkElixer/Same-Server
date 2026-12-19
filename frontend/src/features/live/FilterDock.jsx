import { PiMagnifyingGlass, PiSortAscending } from "react-icons/pi";
import styled from "styled-components";
import { pill, pillOn } from "../../styles/mixins";

const Dock = styled.div.attrs({ "data-reveal": "" })`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  max-width: 52rem;
`;

const SearchField = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  flex: 1;
  min-width: 0;
  min-height: 4.4rem;
  padding: 0 1.2rem;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.09);
  color: ${({ theme }) => theme.colors.muted};
  font-size: 1.5rem;

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.accentSoft};
  }

  svg {
    flex: none;
    font-size: 1.7rem;
  }
`;

const SearchInput = styled.input`
  flex: 1;
  min-width: 0;
  background: none;
  border: none;
  outline: none;
  color: ${({ theme }) => theme.colors.text};
  font: 400 1.6rem/1 "Inter", sans-serif;

  &::placeholder {
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const SortButton = styled.button`
  ${pill}
  min-height: 4.4rem;
  flex: none;
  ${({ $active }) => $active && pillOn}

  &[aria-pressed="true"]::before {
    content: "✓";
    font-weight: 800;
  }
`;

function FilterDock({ search, onSearchChange, searchPlaceholder = "Search channels", sortAsc, onToggleSort }) {
  return (
    <Dock>
      <SearchField>
        <PiMagnifyingGlass />
        <SearchInput
          type="search"
          aria-label={searchPlaceholder}
          value={search}
          placeholder={searchPlaceholder}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </SearchField>
      {onToggleSort && (
        <SortButton type="button" $active={sortAsc} onClick={onToggleSort} aria-pressed={sortAsc}>
          <PiSortAscending />
          A–Z
        </SortButton>
      )}
    </Dock>
  );
}

export default FilterDock;
