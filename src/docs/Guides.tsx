import type { FC } from "react";

import { EXAMPLES, GUIDES, hrefOf } from "./catalog";
import { Code, CommandTabs } from "./Code";
import Sorting from "./demos/sorting";
import { C, H2, LINK, P, PageTitle, PropTable, UL } from "./Prose";
import { Link } from "./router";

const REPO = "https://github.com/NTCHz/data-table";
const ADD = "add NTCHz/data-table/data-table";

const Title: FC<{ id: string }> = ({ id }) => {
  const page = GUIDES.find(guide => guide.id === id);
  return page ? <PageTitle title={page.label} lead={page.lead} /> : null;
};

const USAGE = `const columns: DataTableColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order", size: 130 },
  { accessorKey: "customer", header: "Customer", size: 200 },
];

export const Orders = ({ data }: { data: Order[] }) => {
  const table = useDataTable({ data, columns, getRowId: order => order.id });

  return (
    <div className="grid gap-4">
      <DataTableColumnToggle table={table} />
      <DataTable table={table} className="max-h-96">
        <DataTablePagination table={table} />
      </DataTable>
    </div>
  );
};`;

const IMPORTS = `import {
  DataTable,
  DataTableColumnToggle,
} from "@/components/ui/data-table";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { useDataTable, type DataTableColumnDef } from "@/components/ui/use-data-table";`;

export const Introduction: FC = () => (
  <article>
    <Title id="introduction" />
    <CommandTabs args={ADD} />
    <Sorting />

    <H2>Examples</H2>
    <ul className="grid gap-3 sm:grid-cols-2">
      {EXAMPLES.map(({ id, label, lead }) => (
        <li key={id}>
          <Link
            href={hrefOf(id)}
            className="block h-full rounded-lg border p-4 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="font-medium">{label}</span>
            <span className="mt-1 block text-sm text-muted-foreground">
              {lead}
            </span>
          </Link>
        </li>
      ))}
    </ul>

    <H2>Behaviour to know</H2>
    <UL>
      <li>
        With nested (grouped) columns, only the bottom header row sticks when a
        column is pinned.
      </li>
      <li>
        Column widths come from <C>size</C> (150px by default). Extra space is
        shared out in proportion.
      </li>
    </UL>
    <P className="text-sm text-muted-foreground">
      Source and issues on{" "}
      <a href={REPO} className={LINK}>
        GitHub
      </a>
      .
    </P>
  </article>
);

export const Installation: FC = () => (
  <article>
    <Title id="installation" />
    <H2>1. Set up shadcn</H2>
    <P>
      You need a React project with Tailwind CSS v4 and a <C>components.json</C>
      . Base UI and Radix projects both work. If you don&apos;t have one yet:
    </P>
    <CommandTabs args="init" />

    <H2>2. Add the table</H2>
    <CommandTabs args={ADD} />
    <P>
      This writes every file of the table, including the <C>useDataTable</C>{" "}
      hook, into your <C>components/ui</C> folder, and installs{" "}
      <C>@tanstack/react-table</C> v9, <C>@dnd-kit/core</C>,{" "}
      <C>@dnd-kit/sortable</C>, <C>lucide-react</C> and the shadcn components
      the table uses.{" "}
    </P>
    <P>
      If you have edited <C>table.tsx</C> or another shadcn file it uses, the
      CLI asks before overwriting. Answer <C>N</C> to keep yours.
    </P>

    <H2>If you already have a data table</H2>
    <P>
      Two things can clash: a <C>data-table.tsx</C> of your own, which the CLI
      would overwrite, and TanStack Table v8, which it would upgrade to v9. Run{" "}
      <C>add</C> with <C>--dry-run</C> first to see the list of files. To keep
      your own, install into another folder:
    </P>
    <CommandTabs args={`${ADD} --path src/components/data-table`} />
    <P>
      The shadcn files land there too. Where you already have one, such as{" "}
      <C>button.tsx</C>, the table imports yours, so delete the copy. Import the
      table and <C>use-data-table</C> from the new folder.
    </P>
    <P>
      Still on v8? Keep it, and install v9 next to it under another name (npm
      shown):
    </P>
    <Code
      code={`npm install @tanstack/react-table@^8
npm install @tanstack/react-table-v9@npm:@tanstack/react-table@^9`}
    />
    <P>
      Then change <C>@tanstack/react-table</C> to{" "}
      <C>@tanstack/react-table-v9</C> in the files you just added. Both versions
      ship to the browser until you move the old tables over.
    </P>

    <H2>Upgrading from 0.6 or older</H2>
    <P>
      Since 0.7 the hook and the helpers sit in <C>components/ui</C> with the
      table, instead of <C>hooks</C> and <C>lib</C>. Add the new version, answer{" "}
      <C>y</C>
      for the <C>data-table*</C> files and <C>N</C> for the shadcn files you
      edited, delete the old copies (in the folders your <C>components.json</C>{" "}
      names), and import from <C>@/components/ui/use-data-table</C> and
      <C>@/components/ui/data-table-labels</C>. If you had edited a file,
      compare before you delete it.
    </P>
    <Code
      code={`npx shadcn@latest add "NTCHz/data-table/data-table#v0.7.0"
rm src/hooks/use-data-table.ts src/lib/data-table-*.ts   # your old copies`}
    />

    <H2>3. Use it</H2>
    <Code code={`${IMPORTS}\n\n${USAGE}`} />
    <P>
      Define <C>data</C> and <C>columns</C> outside the component, or take them
      from a query or <C>useMemo</C>. An inline <C>{"data ?? []"}</C> makes a
      new array on every render.
    </P>

    <H2>Pin a version</H2>
    <P>Add a release tag to install the same code every time:</P>
    <CommandTabs args='add "NTCHz/data-table/data-table#v0.7.0"' />
  </article>
);

export const ApiReference: FC = () => (
  <article>
    <Title id="api" />
    <H2>useDataTable</H2>
    <P>
      Takes the{" "}
      <a href="https://tanstack.com/table" className={LINK}>
        TanStack Table
      </a>{" "}
      options for sorting, filtering, pagination, pinning, sizing and
      visibility, and returns the table instance. Other features, such as row
      grouping, have to be added to <C>use-data-table.ts</C> first. The options
      you will reach for most:
    </P>
    <PropTable
      head={["Option", "What it does"]}
      rows={[
        ["data", "The rows. Keep the reference stable between renders."],
        ["columns", "Column definitions, typed as DataTableColumnDef<Row>."],
        ["getRowId", "Returns a stable id for a row. Defaults to its index."],
        ["initialState", "Starting sort, page, pins, widths and visibility."],
        [
          "storageKey",
          "Remembers order, widths, pins and hidden columns in this browser's localStorage, under this key.",
        ],
        ["state", "Slices of state you control, with their on…Change handler."],
        [
          "meta.labels",
          "Replaces built-in texts. Type the object as DataTableLabels to be sure none is missing.",
        ],
        ["manualSorting", "You sort the data, usually on the server."],
        [
          "manualPagination",
          "You pass one page of data, with rowCount. Also shows every row in a table without a pager.",
        ],
        ["rowCount", "Total number of rows on the server."],
      ]}
    />

    <H2>Turn features off</H2>
    <P>
      Every feature is on by default. Set these to <C>false</C>:
    </P>
    <PropTable
      head={["On the table", "On a column"]}
      rows={[
        ["enableSorting", <C>enableSorting</C>],
        ["enableColumnPinning", <C>enablePinning</C>],
        ["enableColumnResizing", <C>enableResizing</C>],
        ["enableHiding", <C>enableHiding</C>],
      ]}
    />

    <H2>DataTable</H2>
    <PropTable
      head={["Prop", "Type", "What it does"]}
      rows={[
        ["table", <C>DataTableInstance</C>, "The result of useDataTable."],
        [
          "className",
          <C>string</C>,
          "Classes for the scroll box. Set a max height here.",
        ],
        ["aria-label", <C>string</C>, "Names the table for screen readers."],
        [
          "isLoading",
          <C>boolean</C>,
          "Placeholder rows with no data, a progress bar with data.",
        ],
        [
          "error",
          <C>ReactNode</C>,
          "What failed, usually with a retry button. Loaded rows stay.",
        ],
        ["variant", <C>string</C>, "grid, lines, striped, minimal or cards."],
        [
          "appearance",
          <C>string</C>,
          "default, soft, solid, contrast or glass. Glass needs a colourful background behind it.",
        ],
        ["density", <C>string</C>, "compact, default or comfortable."],
        [
          "framed",
          <C>boolean</C>,
          "Set to false inside a card, which has its own border and corners.",
        ],
        ["empty", <C>ReactNode</C>, "Shown when there are no rows."],
        [
          "children",
          <C>ReactNode</C>,
          "Footer of the table, usually DataTablePagination.",
        ],
        [
          "minRows",
          <C>number</C>,
          "Keeps the height of this many rows on a short last page.",
        ],
        [
          "onRowClick",
          <C>(row) =&gt; void</C>,
          "Makes rows clickable and focusable.",
        ],
        [
          "rowClassName",
          <C>(row) =&gt; string</C>,
          "Classes for a row. To colour it, return a --dt-tint, as below.",
        ],
        [
          "enableColumnReorder",
          <C>boolean</C>,
          "Set to false to stop headers from being dragged.",
        ],
      ]}
    />

    <H2>Colour a row</H2>
    <P>
      Cells cover the background of their row, so <C>bg-*</C> on it does not
      show. Set <C>--dt-tint</C> instead. Use a see-through colour, and hover
      and selection stay visible:
    </P>
    <Code
      code={`<DataTable
  table={table}
  rowClassName={order =>
    order.status === "Refunded"
      ? "[--dt-tint:--alpha(var(--color-red-500)/10%)]"
      : undefined
  }
/>`}
    />

    <H2>Your own colours</H2>
    <P>
      Variants and appearances are sets of <C>--dt-*</C> variables in{" "}
      <C>data-table-styles.ts</C>. Add an entry there to make your own. To
      change only the header, set <C>--table-header</C> to an opaque colour in
      your theme.
    </P>

    <H2>DataTableToolbar and DataTableSearch</H2>
    <P>
      From <C>data-table-toolbar.tsx</C>. The toolbar shows its children, or{" "}
      <C>actions</C> while rows are selected. The search box sets{" "}
      <C>globalFilter</C>; with <C>manualFiltering</C>, control that state and
      send it to your server.
    </P>

    <H2>DataTableFilter</H2>
    <P>
      From <C>data-table-filter.tsx</C>. Put one in the toolbar for each column
      people filter by. It keeps the rows whose value is ticked. A column can
      still have its own <C>filterFn</C>, but this menu sets an array, so use
      one that accepts a list.
    </P>
    <PropTable
      head={["Prop", "Type", "What it does"]}
      rows={[
        ["table", <C>DataTableInstance</C>, "The result of useDataTable."],
        ["column", <C>string</C>, "Id of the column."],
        ["title", <C>string</C>, "Button text. Defaults to the header."],
        [
          "options",
          <C>{"{ value, label?, count? }[]"}</C>,
          "The choices, in this order. Defaults to every value in the column. Required with manualFiltering: control columnFilters and send it to your server.",
        ],
      ]}
    />

    <H2>selectColumn</H2>
    <P>
      From <C>data-table-select-column.tsx</C>. Call it once, outside the
      component, in your <C>columns</C>. Read the result with{" "}
      <C>table.getSelectedRowModel().rows</C>, or with{" "}
      <C>table.getSelectedRowIds()</C> when a server pages. Call{" "}
      <C>table.resetRowSelection(true)</C> after deleting rows. Pass{" "}
      <C>getRowId</C> too, or the selection follows row positions instead of
      records.
    </P>

    <H2>Numbers</H2>
    <P>
      Set <C>{'meta: { align: "end" }'}</C> on number columns. Digits line up
      and the header follows.
    </P>

    <H2>DataTableColumnToggle</H2>
    <P>
      A menu that shows and hides columns, and resets their layout. It takes{" "}
      <C>table</C>. A column with a text <C>header</C> is listed by that text,
      any other by its id.
    </P>

    <H2>DataTablePagination</H2>
    <PropTable
      head={["Prop", "Type", "What it does"]}
      rows={[
        ["table", <C>DataTableInstance</C>, "The result of useDataTable."],
        [
          "variant",
          <C>string</C>,
          "numbers, simple or load-more. Load more adds the initialState page size (10 if unset) each time, so a server gets a larger pageSize.",
        ],
        [
          "pageSizeOptions",
          <C>number[]</C>,
          "Page sizes to offer. Defaults to 5, 10, 25, 50, 100 and 200. Client-side tables also offer all rows.",
        ],
      ]}
    />
  </article>
);
