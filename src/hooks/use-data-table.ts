import {
  columnFilteringFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFns,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnMeta,
  type ReactTable,
  type RowData,
  type TableFeatures,
  type TableOptions,
} from "@tanstack/react-table";

// room for a short label, the sort icon and the pin button
const MIN_COLUMN_SIZE = 60;

export type DataTableColumnMeta = {
  /** `end` for numbers, so digits line up. The header follows. */
  align?: "start" | "center" | "end";
  /** Keeps the column out of drag-to-reorder. */
  isFixed?: boolean;
};

const isShiftClick = (event: unknown) =>
  (event as { nativeEvent?: MouseEvent }).nativeEvent?.shiftKey === true;

const features = tableFeatures({
  columnFilteringFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns,
  // The intersection keeps fields a project added to the global ColumnMeta.
  columnMeta: {} as DataTableColumnMeta & ColumnMeta<TableFeatures, RowData>,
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
    isRowRangeSelectionEvent: isShiftClick,
    ...options,
    defaultColumn: { minSize: MIN_COLUMN_SIZE, ...options.defaultColumn },
    features,
  });
