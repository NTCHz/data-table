import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { EXAMPLES, GUIDES, hrefOf, type Page } from "../src/docs/catalog.ts";

const REPO = "NTCHz/data-table";
const { version } = JSON.parse(readFileSync("package.json", "utf8"));

const guideLines = (pages: readonly Page[]) =>
  pages.map(page => `- [${page.label}](${hrefOf(page.id)}): ${page.lead}`);

const exampleLines = (pages: readonly Page[]) =>
  pages.map(
    page =>
      `- [${page.label}](https://github.com/${REPO}/blob/main/src/docs/demos/${page.id}.tsx): ${page.lead}`
  );

const text = `# data-table

> Data table for shadcn projects, built on TanStack Table v9 and shipped as a shadcn registry from GitHub (${REPO}, v${version}). The source is copied into your project; there is no npm package.

## Rules for agents

- Install with \`npx shadcn@latest add ${REPO}/data-table\`. Pin a release with \`${REPO}/data-table#v${version}\`.
- Every file installs into \`components/ui/data-table/\`. Import from there, e.g. \`@/components/ui/data-table/data-table\` and \`@/components/ui/data-table/use-data-table\`.
- It needs @tanstack/react-table v9. Installing upgrades v8 and breaks existing v8 tables; to keep them, install v9 under an npm alias (see the README). The v8 API is different: pinning uses \`start\` and \`end\`, not \`left\` and \`right\`.
- Create the table with \`useDataTable\`, then pass it to \`DataTable\` and \`DataTableColumnToggle\`. Put \`DataTablePagination\` inside \`DataTable\` as its child. For a table without one, set \`manualPagination: true\`, or only ten rows show.
- Inside a Card, pass \`framed={false}\` to \`DataTable\`.
- Keep \`data\` and \`columns\` referentially stable. Never pass \`data ?? []\` inline.
- For server data set \`manualSorting\`, \`manualPagination\` and \`rowCount\`, and control \`sorting\` and \`pagination\`. With \`DataTableSearch\`, also set \`manualFiltering\` and control \`globalFilter\`, or the search only covers the loaded page.
- Filter by a column's values with \`<DataTableFilter table={table} column="status" />\` in the toolbar; no \`filterFn\` is needed. With \`manualFiltering\`, pass \`options\` and control \`columnFilters\`.
- For row selection put \`selectColumn<Row>()\` first in \`columns\`, pass \`getRowId\`, and wrap bulk actions in \`<DataTableToolbar table={table} actions={...}>\`.
- Pass \`isLoading\` and \`error\` to \`DataTable\` instead of rendering your own spinner or message. Give it an \`aria-label\`.
- Colour a row with \`rowClassName\` returning \`[--dt-tint:...]\`. A \`bg-*\` class on the row does not show.
- To remember column order, widths, pins and visibility, pass a unique \`storageKey\` to \`useDataTable\`. Do not write your own localStorage code.
- Translate built-in texts with \`meta: { labels }\` on \`useDataTable\`, typed as \`DataTableLabels\` from \`@/components/ui/data-table/labels\`. Do not edit the component files for it.
- Right-align numbers with \`meta: { align: "end" }\` on the column.

## Guides

${guideLines(GUIDES).join("\n")}

## Examples

${exampleLines(EXAMPLES).join("\n")}

## Optional

- [README](https://github.com/${REPO}/blob/main/README.md)
- [registry.json](https://github.com/${REPO}/blob/main/registry.json)
`;

mkdirSync("public", { recursive: true });
writeFileSync("public/llms.txt", text);
