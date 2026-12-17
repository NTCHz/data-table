"use no memo";
// Row and table objects keep their identity while their getters change, so
// React Compiler would cache a stale selection.

import { tableLabels } from "@/components/ui/data-table/labels";
import type {
  DataTableColumnDef,
  DataTableInstance,
} from "@/components/ui/data-table/use-data-table";
import type { RowData } from "@tanstack/react-table";

const CHECKBOX = "block size-4 cursor-pointer accent-primary dark:scheme-dark";
const COLUMN_SIZE = 48;

const SelectPage = <TData extends RowData>({
  table,
}: {
  table: DataTableInstance<TData>;
}) => {
  if (table.options.enableMultiRowSelection === false) return null;
  const isAll = table.getIsAllPageRowsSelected();
  return (
    <input
      type="checkbox"
      aria-label={tableLabels(table).selectPage}
      className={CHECKBOX}
      ref={input => {
        if (input)
          input.indeterminate = !isAll && table.getIsSomePageRowsSelected();
      }}
      checked={isAll}
      disabled={!table.getRowModel().rows.some(row => row.getCanSelect())}
      onChange={table.getToggleAllPageRowsSelectedHandler()}
    />
  );
};

/**
 * A checkbox column. Shift-click selects a range. Pass `getRowId` to
 * `useDataTable`, or a selection sticks to row positions instead of records.
 */
export const selectColumn = <
  TData extends RowData,
>(): DataTableColumnDef<TData> => ({
  id: "select",
  size: COLUMN_SIZE,
  minSize: COLUMN_SIZE,
  enableSorting: false,
  enablePinning: false,
  enableResizing: false,
  enableHiding: false,
  enableGlobalFilter: false,
  meta: { isFixed: true },
  // Native checkboxes: shadcn's differ between Radix and Base UI on the mixed state.
  header: ({ table }) => (
    <SelectPage table={table as DataTableInstance<TData>} />
  ),
  cell: ({ row, table }) => (
    <input
      type="checkbox"
      aria-label={tableLabels(table).selectRow(row.id)}
      className={CHECKBOX}
      checked={row.getIsSelected()}
      disabled={!row.getCanSelect()}
      onChange={row.getToggleSelectedHandler()}
    />
  ),
});
