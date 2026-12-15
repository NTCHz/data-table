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
    id: "sorting",
    label: "Sorting",
    lead: "Click a header to sort, and Shift-click a second one to sort by both. Headers are buttons, so Enter and Space work too.",
  },
  {
    id: "column-pinning",
    label: "Column Pinning",
    lead: "Keep columns in view while the rest scroll sideways. Hover or focus a header for its pin button.",
  },
  {
    id: "column-resizing",
    label: "Column Resizing",
    lead: "Drag a header edge, or focus it and use the left and right arrow keys. Double-click to reset the width.",
  },
  {
    id: "column-visibility",
    label: "Column Visibility",
    lead: "Let people choose the columns they need. Columns with enableHiding: false stay out of the menu.",
  },
  {
    id: "sticky-header",
    label: "Sticky Header",
    lead: "Give the table a max height and its rows scroll under the header.",
  },
  {
    id: "pagination",
    label: "Pagination",
    lead: "Add the footer for page buttons, a row range and a page-size select.",
  },
  {
    id: "server-side",
    label: "Server-side Data",
    lead: "Own the sorting and pagination state, send it to your API, and pass back one page of rows with the total count.",
  },
  {
    id: "empty-state",
    label: "Empty State",
    lead: "Pass your own content for a table with no rows, or leave it out for the default message.",
  },
];

export const hrefOf = (id: string) =>
  id === "introduction" ? "/" : `/docs/${id}`;
