import {
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ReactTable,
  type RowData,
  type TableOptions,
} from "@tanstack/react-table";

// room for a short label, the sort icon and the pin button
const MIN_COLUMN_SIZE = 60;

const features = tableFeatures({
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSortingFeature,
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  sortFns,
});

type Features = typeof features;

export type DataTableColumnDef<
  TData extends RowData,
  TValue = unknown,
> = ColumnDef<Features, TData, TValue>;

export type DataTableInstance<TData extends RowData> = ReactTable<
  Features,
  TData
>;

export type DataTableColumn<TData extends RowData> = ReturnType<
  DataTableInstance<TData>["getAllLeafColumns"]
>[number];

export type DataTableHeader<TData extends RowData> = ReturnType<
  DataTableInstance<TData>["getFlatHeaders"]
>[number];

export type DataTableOptions<TData extends RowData> = Omit<
  TableOptions<Features, TData>,
  "features"
>;

export const useDataTable = <TData extends RowData>(
  options: DataTableOptions<TData>
): DataTableInstance<TData> =>
  useTable<Features, TData>({
    columnResizeMode: "onChange",
    renderFallbackValue: "—",
    sortDescFirst: false,
    ...options,
    defaultColumn: { minSize: MIN_COLUMN_SIZE, ...options.defaultColumn },
    features,
  });
