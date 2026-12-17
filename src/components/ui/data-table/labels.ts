const ENGLISH = {
  loading: "Loading",
  empty: "No data available",
  emptyHint: "Data will appear here when available",
  noMatches: "No matches",
  noMatchesHint: (query: string) => `Nothing matches “${query}”.`,
  noMatchesFilterHint: "No row fits the current filters.",
  emptyPage: "Nothing on this page",
  firstPage: "Go to the first page",

  search: "Search",
  clearSearch: "Clear search",
  clearFilter: "Clear filter",
  clearFilters: "Clear filters",
  selected: (count: number) => `${count} selected`,
  clearSelection: "Clear selection",
  selectPage: "Select all rows on this page",
  selectRow: (id: string) => `Select row ${id}`,

  columns: "Columns",
  resetColumns: "Reset columns",
  columnMenu: (column: string) => `${column} column options`,
  moveLeft: "Move left",
  moveRight: "Move right",
  narrower: "Narrower",
  wider: "Wider",
  fitWidth: "Fit to content",
  pin: "Pin",
  unpin: "Unpin",
  resize: (column: string) => `Resize ${column}`,
  resizeHint: "Drag to resize, double-click to fit",

  rows: "Rows",
  rowsPerPage: "Rows per page",
  /** Between the visible rows and the total: 1–10 of 57. */
  of: "of",
  pagination: "Pagination",
  page: (page: number) => `Page ${page}`,
  pageOf: (page: number, count: number) => `Page ${page} of ${count}`,
  previousPage: "Previous page",
  nextPage: "Next page",
  loadMore: "Load more",
};

export type DataTableLabels = typeof ENGLISH;

/** The English texts, with those from `meta.labels` on top. */
export const tableLabels = (table: {
  options: { meta?: { labels?: Partial<DataTableLabels> } };
}): DataTableLabels => ({
  ...ENGLISH,
  // A lookup without a translation gives undefined, which a spread would keep.
  ...Object.fromEntries(
    Object.entries(table.options.meta?.labels ?? {}).filter(
      ([, text]) => text !== undefined
    )
  ),
});
