import { useSearchParams } from "react-router-dom";

// Keep each list's filters in its history entry, including embedded episode lists.
export function useListControls(prefix = "") {
  const [params, setParams] = useSearchParams();
  const search = params.get(prefix + "filter") || "";
  const sortAsc = params.get(prefix + "sort") === "az";
  const query = search.trim().toLowerCase();

  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(prefix + key, value);
    else next.delete(prefix + key);
    setParams(next, { replace: true, preventScrollReset: true });
  }

  const apply = (items, getTitle) => {
    const matches = items.filter((item) => getTitle(item).toLowerCase().includes(query));
    return sortAsc ? matches.sort((a, b) => getTitle(a).localeCompare(getTitle(b))) : matches;
  };

  return {
    query,
    sortAsc,
    isFiltering: Boolean(query) || sortAsc,
    apply,
    dockProps: {
      search,
      onSearchChange: (value) => update("filter", value),
      sortAsc,
      onToggleSort: () => update("sort", sortAsc ? "" : "az"),
    },
  };
}
