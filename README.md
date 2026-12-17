# data-table

Data table for shadcn projects (Tailwind v4), distributed as a **shadcn registry**: the source is copied into your repo. Built on TanStack Table v9.

Search · filters · row selection · sorting · column pinning · resizing · drag to reorder · show/hide columns · saved column layout · translation · sticky header · pagination · loading, empty and error states

Docs and live examples: https://data-table.shipfold.com

## Install

Requires a project set up with `shadcn init`.

```bash
npx shadcn@latest add NTCHz/data-table/data-table
npx shadcn@latest add NTCHz/data-table/data-table#v0.8.0   # pin to a tag
```

If you have edited `table.tsx` or another shadcn file this uses, the CLI asks before overwriting it. Answer `N` to keep yours.

All files go into a `components/ui/data-table/` folder, the `useDataTable` hook included. The CLI also installs `@tanstack/react-table@^9`, `@dnd-kit/core`, `@dnd-kit/sortable`, `lucide-react` and the shadcn components it uses.

### Upgrading from 0.7 or older

Since 0.8 every file of the table sits in its own folder, `components/ui/data-table/`, and the names lost their `data-table-` prefix. Add the new version, delete the old copies, and change the imports. If you had edited one of the old files, compare before you delete it. Answer `N` if the CLI asks about a shadcn file you edited, such as `table.tsx`.

```bash
npx shadcn@latest add "NTCHz/data-table/data-table#v0.8.0"
rm src/components/ui/data-table*.tsx src/components/ui/data-table-*.ts src/components/ui/use-data-table.ts   # from 0.7
rm src/components/ui/data-table*.tsx src/hooks/use-data-table.ts src/lib/data-table-*.ts   # from 0.6 or older
```

| Before                                                                                      | Since 0.8                                                                               |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `@/components/ui/data-table`                                                                | `@/components/ui/data-table/data-table`                                                 |
| `@/components/ui/data-table-pagination`, `-toolbar`, `-filter`, `-select-column`, `-labels` | `@/components/ui/data-table/pagination`, `toolbar`, `filter`, `select-column`, `labels` |
| `@/components/ui/use-data-table` (0.7), `@/hooks/use-data-table` (0.6)                      | `@/components/ui/data-table/use-data-table`                                             |

### If you already have a data table

The table installs into `components/ui/data-table/`, so a `data-table.tsx` of your own stays. It does upgrade TanStack Table v8 to v9. To stay on v8, install v9 next to it and change `@tanstack/react-table` to `@tanstack/react-table-v9` in the files you just added:

```bash
npm install @tanstack/react-table@^8
npm install @tanstack/react-table-v9@npm:@tanstack/react-table@^9
```

## Use

```tsx
const columns: DataTableColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order", size: 130 },
  { accessorKey: "total", header: "Total", cell: ({ row }) => `฿${row.original.total}` },
];

const table = useDataTable({ data, columns, getRowId: order => order.id });

<DataTableColumnToggle table={table} />
<DataTable table={table} className="max-h-96">
  <DataTablePagination table={table} />
</DataTable>
```

Keep `data` and `columns` referentially stable: define them outside the component, or use query data or `useMemo`. `data ?? []` inline makes a new array on every render.

`useDataTable` takes the TanStack Table options of the features above. Others, such as row grouping, need their feature added in `use-data-table.ts` first. To turn a feature off:

| Feature    | Whole table                               | One column       |
| ---------- | ----------------------------------------- | ---------------- |
| Sorting    | `enableSorting`                           | `enableSorting`  |
| Pinning    | `enableColumnPinning`                     | `enablePinning`  |
| Resizing   | `enableColumnResizing`                    | `enableResizing` |
| Show/hide  | `enableHiding`                            | `enableHiding`   |
| Reordering | `<DataTable enableColumnReorder={false}>` | —                |

### Search and selection

```tsx
const columns = [
  selectColumn<Order>(),
  { accessorKey: "total", header: "Total", meta: { align: "end" } },
];

<DataTableToolbar table={table} actions={<Button>Export</Button>}>
  <DataTableSearch table={table} />
</DataTableToolbar>
<DataTable table={table} aria-label="Orders" isLoading={isLoading} error={error} />
```

Pass `getRowId` when rows can be selected. Read the selection with `table.getSelectedRowModel().rows`, or with `table.getSelectedRowIds()` when a server pages, since only the current page is loaded. Call `table.resetRowSelection(true)` after deleting rows.

### Filters

```tsx
<DataTableToolbar table={table}>
  <DataTableFilter table={table} column="status" />
</DataTableToolbar>
```

Lists every value in the column with its count, and keeps the rows that match any ticked value. To choose the order or the texts, pass `options={[{ value: "paid", label: "Paid" }]}`.

When a server filters, set `manualFiltering`, always pass `options`, and control `columnFilters`. It looks like `[{ id: "status", value: ["paid", "pending"] }]`.

A list means "any of these" by default. If you set a `[from, to]` range in code, give the column `filterFn: "inNumberRange"` or `"inDateRange"`.

### Saved column layout

```tsx
const table = useDataTable({ data, columns, storageKey: "orders" });
```

Order, widths, pins and hidden columns are kept in `localStorage` under that key, so use a different key for every table. `DataTableColumnToggle` has a "Reset columns" item. To store the layout on a server instead, control those slices with `state` and their `on…Change` handlers.

### Translation

```tsx
const table = useDataTable({
  data,
  columns,
  meta: {
    labels: { rows: "แถว", selected: count => `เลือกแล้ว ${count} รายการ` },
  },
});
```

Every built-in text can be replaced; the rest stay English. `components/ui/data-table/labels.ts` lists them, and the [Thai example](https://data-table.shipfold.com/docs/translation) is complete.

### Styles

```tsx
<DataTable table={table} variant="striped" appearance="soft" density="compact">
  <DataTablePagination table={table} variant="simple" />
</DataTable>
```

| Prop                 | Values                                                   |
| -------------------- | -------------------------------------------------------- |
| `variant`            | `grid` (default), `lines`, `striped`, `minimal`, `cards` |
| `appearance`         | `default`, `soft`, `solid`, `contrast`, `glass`          |
| `density`            | `compact`, `default`, `comfortable`                      |
| pagination `variant` | `numbers` (default), `simple`, `load-more`               |

To colour single rows, return a `--dt-tint` from `rowClassName`. Cells cover the row's own background:

```tsx
<DataTable
  table={table}
  rowClassName={order =>
    order.isLate ? "[--dt-tint:--alpha(var(--color-red-500)/10%)]" : undefined
  }
/>
```

Colours come from your theme. `glass` needs a colourful background behind it. To add your own, edit `data-table/styles.ts`. To change only the header, set `--table-header` to an opaque colour in your theme.

Inside a card, pass `framed={false}` to drop the table's own border and corners.

### Server-side data

The table does not sort or page for you in manual mode. Fetch from the state you control and pass `rowCount`:

```tsx
const table = useDataTable({
  data,
  columns,
  rowCount,
  manualSorting: true,
  manualPagination: true,
  manualFiltering: true, // with DataTableSearch or DataTableFilter
  state: { sorting, pagination, globalFilter, columnFilters },
  onSortingChange: setSorting,
  onPaginationChange: setPagination,
  onGlobalFilterChange: setGlobalFilter,
  onColumnFiltersChange: setColumnFilters,
});
```

If `rowCount` can shrink, move `pageIndex` back yourself when it falls past the last page.

## Behaviour to know

- Hover or focus a header for its menu: move, resize and pin without dragging. On touch screens the button always shows.
- A pinned column freezes where it is, and cannot be dragged until it is unpinned.
- With nested (grouped) columns, only the bottom header row sticks when a column is pinned.
- Without `<DataTablePagination>` only the first 10 rows show, and the console warns. Set `manualPagination: true` to show them all.
- The header sticks inside the table box, so give `DataTable` a max height.
- Column widths come from `size` (default 150px). Extra space is shared out in proportion.

## Docs site

`bun run dev` serves the docs. Each page in `src/docs/catalog.ts` under `EXAMPLES` shows the demo of the same name in `src/docs/demos/`, live and as code. To add one, add both.

The `Dockerfile` builds the site and serves it with nginx on port 80.

## Develop

```bash
bun install
bun run dev
bun run test
```

## License

MIT. Uses components from [shadcn/ui](https://github.com/shadcn-ui/ui) (MIT), see [LICENSE](LICENSE).
