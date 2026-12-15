import {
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

const features = tableFeatures({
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

export type DataTableOptions<TData extends RowData> = Omit<
  TableOptions<Features, TData>,
  "features"
>;

export const useDataTable = <TData extends RowData>(
  options: DataTableOptions<TData>
): DataTableInstance<TData> =>
  useTable<Features, TData>({
    columnResizeMode: "onChange",
    ...options,
    features,
  });
