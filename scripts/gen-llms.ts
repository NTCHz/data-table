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
- It needs @tanstack/react-table v9. The v8 API is different: pinning uses \`start\` and \`end\`, not \`left\` and \`right\`.
- Create the table with \`useDataTable\`, then pass it to \`DataTable\` and \`DataTableColumnToggle\`. Put \`DataTablePagination\` inside \`DataTable\` as its child.
- Keep \`data\` and \`columns\` referentially stable. Never pass \`data ?? []\` inline.
- For server data set \`manualSorting\`, \`manualPagination\` and \`rowCount\`, and control \`sorting\` and \`pagination\`.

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
