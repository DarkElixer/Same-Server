// The A–Z choice every filter sheet offers; see FilterSheet for the shape.
export function sortGroup(sortAsc, onToggleSort, defaultLabel = "Default") {
  return {
    label: "Sort by",
    value: sortAsc ? "az" : "",
    options: [["", defaultLabel], ["az", "A–Z"]],
    onChange: onToggleSort,
  };
}
