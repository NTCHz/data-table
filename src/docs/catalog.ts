export type Page = { id: string; label: string; lead: string };

export const GUIDES: readonly Page[] = [
  {
    id: "introduction",
    label: "Introduction",
    lead: "A data table for shadcn projects, built on TanStack Table v9. The CLI copies the source into your project, so the code is yours to change.",
  },
  {
    id: "installation",
    label: "Installation",
    lead: "data-table is a shadcn GitHub registry, not an npm package. The shadcn CLI reads registry.json from the repo and writes the files into your project.",
  },
  {
    id: "api",
    label: "API Reference",
    lead: "One hook creates the table. Three components render it.",
  },
];

/** Each id is also the file name of its demo in ./demos. */
export const EXAMPLES: readonly Page[] = [
  {
    id: "styles",
    label: "Styles",
    lead: "Mix five layouts, five colour appearances, three densities and three kinds of pagination. Every colour comes from your theme.",
  },
  {
    id: "search",
    label: "Search",
    lead: "Filter every text and number column at once. No matches and no data each get their own message.",
  },
  {
    id: "filters",
    label: "Filters",
    lead: "Tick the values to keep. Each count follows the search and the other filters. Best for columns with a short list of values, such as a status.",
  },
  {
    id: "row-selection",
    label: "Row Selection",
    lead: "Pick rows with checkboxes, or Shift-click a range. The actions take the toolbar's place, so the table never moves. The header checkbox covers the current page, and the count includes other pages.",
  },
  {
    id: "loading-and-errors",
    label: "Loading and Errors",
    lead: "The first load shows placeholder rows. A refresh keeps the old rows under a progress bar. An error says what failed and offers a retry.",
  },
  {
    id: "sorting",
    label: "Sorting",
    lead: "Click a header to sort, and Shift-click a second one to sort by both. Headers are buttons, so Enter and Space work too.",
  },
  {
    id: "column-pinning",
    label: "Column Pinning",
    lead: "Keep columns in view while the rest scroll sideways. A pinned column stays where it is until it reaches the edge. Hover or focus a header and open its menu to pin it.",
  },
  {
    id: "column-resizing",
    label: "Column Resizing",
    lead: "Drag a header edge, or focus it and use the left and right arrow keys. Double-click it to fit the column to its content. The header menu does the same by click or tap.",
  },
  {
    id: "column-reordering",
    label: "Column Reordering",
    lead: "Drag a header sideways, or focus it and press Alt with the left or right arrow key. The header menu moves a column by click or tap. Pinned columns stay put.",
  },
  {
    id: "column-visibility",
    label: "Column Visibility",
    lead: "Let people choose the columns they need. Columns with enableHiding: false stay out of the menu.",
  },
  {
    id: "saved-layout",
    label: "Saved Layout",
    lead: "Give the table a storageKey, and each person's column order, widths, pins and hidden columns survive a reload. Change something, then refresh the page. Reset columns in the menu undoes it all.",
  },
  {
    id: "sticky-header",
    label: "Sticky Header",
    lead: "Give the table a max height and its rows scroll under the header.",
  },
  {
    id: "pagination",
    label: "Pagination",
    lead: "Put the footer inside the table. Pick a page size from the list, or type any number and press Enter.",
  },
  {
    id: "row-click",
    label: "Row Click",
    lead: "Open a record from its row. Rows take focus and answer to Enter, and buttons or links inside a cell keep their own click.",
  },
  {
    id: "server-side",
    label: "Server-side Data",
    lead: "Own the sorting and pagination state, send it to your API, and pass back one page of rows with the total count.",
  },
  {
    id: "translation",
    label: "Translation",
    lead: "Pass your own texts as meta.labels. Leave one out and it stays English. This table is in Thai.",
  },
  {
    id: "empty-state",
    label: "Empty State",
    lead: "Pass your own content for a table with no rows, or leave it out for the default message.",
  },
];

export const hrefOf = (id: string) =>
  id === "introduction" ? "/" : `/docs/${id}`;
