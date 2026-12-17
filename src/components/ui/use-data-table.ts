import type { DataTableLabels } from "@/components/ui/data-table-labels";
import {
  columnFacetingFeature,
  columnFilteringFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createFacetedRowModel,
  createFacetedUniqueValues,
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
  type TableMeta,
  type TableOptions,
} from "@tanstack/react-table";
import { useEffect, useLayoutEffect, useRef } from "react";

// room for a short label and the sort icon
const MIN_COLUMN_SIZE = 60;

export type DataTableColumnMeta = {
  /** `end` for numbers, so digits line up. The header follows. */
  align?: "start" | "center" | "end";
  /** Keeps the column out of drag-to-reorder. */
  isFixed?: boolean;
};

export type DataTableMeta = {
  /** Replaces built-in texts, e.g. with a translation. */
  labels?: Partial<DataTableLabels>;
};

const isShiftClick = (event: unknown) =>
  (event as { nativeEvent?: MouseEvent }).nativeEvent?.shiftKey === true;

/** null, undefined and "" look the same in a table, so they filter as one. */
export const filterKey = (value: unknown) =>
  value === "" ? null : (value ?? null);

// A list means any of these values, as DataTableFilter sets. TanStack's own
// default would read it as a text, or as a range on numbers and dates.
const matchesFilter = Object.assign(
  (
    row: { getValue: (columnId: string) => unknown },
    columnId: string,
    filter: unknown
  ) => {
    const value = row.getValue(columnId);
    return Array.isArray(filter)
      ? filter.some(choice => filterKey(choice) === filterKey(value))
      : String(value ?? "")
          .toLowerCase()
          .includes(String(filter).toLowerCase());
  },
  { autoRemove: (filter: unknown) => filterKey(filter) === null }
);

const features = tableFeatures({
  columnFacetingFeature,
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
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  filteredRowModel: createFilteredRowModel(),
  filterFns,
  // The intersections keep fields a project added to the global types.
  columnMeta: {} as DataTableColumnMeta & ColumnMeta<TableFeatures, RowData>,
  tableMeta: {} as DataTableMeta & TableMeta<TableFeatures, RowData>,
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
> & {
  /**
   * Remembers column order, widths, visibility and pins under this key in
   * localStorage. Use a different key for every table.
   */
  storageKey?: string;
};

const LAYOUT = [
  "columnOrder",
  "columnPinning",
  "columnSizing",
  "columnVisibility",
] as const;

const isIds = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(id => typeof id === "string");

const isRecordOf = (value: unknown, type: "number" | "boolean") =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  Object.values(value).every(entry => typeof entry === type);

export const resetColumnLayout = <TData extends RowData>(
  table: DataTableInstance<TData>
) => {
  table.resetColumnOrder();
  table.resetColumnPinning();
  table.resetColumnSizing();
  table.resetColumnVisibility();
};

const isInitial = <TData extends RowData>(
  table: DataTableInstance<TData>,
  slice: (typeof LAYOUT)[number]
) =>
  JSON.stringify(table.state[slice]) ===
  JSON.stringify(table.initialState[slice]);

// TanStack puts columns missing from the order last. Here each one follows the
// column defined before it. Ids without a column stay: it may still be loading.
const placeNewColumns = <TData extends RowData>(
  table: DataTableInstance<TData>,
  ids: string[]
) => {
  const { columnOrder } = table.state;
  if (isInitial(table, "columnOrder")) return;
  if (ids.every(id => columnOrder.includes(id))) return;
  // An updater: a restore in the same commit may already have set another order.
  table.setColumnOrder(current => {
    const order = [...current];
    ids.forEach((id, index) => {
      if (order.length > 0 && !order.includes(id))
        order.splice(order.indexOf(ids[index - 1]) + 1, 0, id);
    });
    return order;
  });
};

const restoreLayout = <TData extends RowData>(
  table: DataTableInstance<TData>,
  key: string
) => {
  const saved = JSON.parse(localStorage.getItem(key) ?? "null") ?? {};
  if (isIds(saved.columnOrder)) table.setColumnOrder(saved.columnOrder);
  if (isIds(saved.columnPinning?.start) && isIds(saved.columnPinning?.end))
    table.setColumnPinning(saved.columnPinning);
  if (isRecordOf(saved.columnSizing, "number"))
    table.setColumnSizing(saved.columnSizing);
  if (isRecordOf(saved.columnVisibility, "boolean"))
    table.setColumnVisibility(saved.columnVisibility);
};

const saveLayout = <TData extends RowData>(
  table: DataTableInstance<TData>,
  key: string
) => {
  // Only what differs, so people still get later changes to your initialState.
  const changed = LAYOUT.filter(slice => !isInitial(table, slice)).map(
    slice => [slice, table.state[slice]]
  );
  if (changed.length > 0)
    localStorage.setItem(key, JSON.stringify(Object.fromEntries(changed)));
  else localStorage.removeItem(key);
};

// Storage can be full, blocked or hold broken data. The table works without it.
const tryStorage = (action: () => void) => {
  try {
    action();
  } catch (error) {
    console.warn("data-table: could not use the saved column layout", error);
  }
};

const useStoredLayout = <TData extends RowData>(
  table: DataTableInstance<TData>,
  key: string | undefined
) => {
  const skipSave = useRef(false);
  const lastKey = useRef(key);
  const { columnOrder, columnPinning, columnSizing, columnVisibility } =
    table.state;
  const isResizing = table.state.columnResizing.isResizingColumn !== false;

  // After hydration but before paint: the server cannot know the saved layout.
  useLayoutEffect(() => {
    if (!key) return;
    // The save below still sees the state from before this restore.
    skipSave.current = true;
    if (lastKey.current !== key) resetColumnLayout(table);
    lastKey.current = key;
    tryStorage(() => restoreLayout(table, key));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only for a new key
  }, [key]);

  // The order they are defined in, which columnOrder does not affect.
  const definedIds = table
    .getAllFlatColumns()
    .filter(column => column.columns.length === 0)
    .map(column => column.id);

  useLayoutEffect(() => {
    if (key) placeNewColumns(table, definedIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- definedIds is compared by value
  }, [key, columnOrder, definedIds.join()]);

  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    if (key && !isResizing) tryStorage(() => saveLayout(table, key));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- table changes on every render
  }, [
    key,
    isResizing,
    columnOrder,
    columnPinning,
    columnSizing,
    columnVisibility,
  ]);
};

export const useDataTable = <TData extends RowData>({
  storageKey,
  ...options
}: DataTableOptions<TData>): DataTableInstance<TData> => {
  const table = useTable<Features, TData>({
    columnResizeMode: "onChange",
    renderFallbackValue: "—",
    sortDescFirst: false,
    isRowRangeSelectionEvent: isShiftClick,
    ...options,
    defaultColumn: {
      minSize: MIN_COLUMN_SIZE,
      filterFn: matchesFilter,
      ...options.defaultColumn,
    },
    features,
  });
  useStoredLayout(table, storageKey);
  return table;
};
