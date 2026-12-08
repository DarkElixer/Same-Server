import { useState } from "react";

// Search + A–Z state shared by every list page; pair with <FilterDock {...dockProps} />.
export function useListControls() {
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(false);
  const query = search.trim().toLowerCase();

  const apply = (items, getTitle) => {
    const matches = items.filter((item) => getTitle(item).toLowerCase().includes(query));
    return sortAsc ? matches.sort((a, b) => getTitle(a).localeCompare(getTitle(b))) : matches;
  };

  return {
    query,
    sortAsc,
    isFiltering: Boolean(query) || sortAsc,
    apply,
    dockProps: { search, onSearchChange: setSearch, sortAsc, onToggleSort: () => setSortAsc((v) => !v) },
  };
}
