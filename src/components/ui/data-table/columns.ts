import type {
  DataTableColumn,
  DataTableColumnDef,
  DataTableInstance,
} from "@/components/ui/data-table/use-data-table";
import { arrayMove } from "@dnd-kit/sortable";
import type { RowData } from "@tanstack/react-table";
import type { CSSProperties } from "react";

const AUTO_FIT_MAX = 600;

export const columnLabel = <TData extends RowData>(
  column: DataTableColumn<TData>
) => {
  const { header } = column.columnDef as DataTableColumnDef<TData>;
  return typeof header === "string" ? header : column.id;
};

// getAllLeafColumns follows columnOrder only. TanStack's visible cells and
// headers hoist pinned columns to the edge; here they freeze where they are.
export const visibleColumns = <TData extends RowData>(
  table: DataTableInstance<TData>
) => table.getAllLeafColumns().filter(column => column.getIsVisible());

export const pinStyle = <TData extends RowData>(
  table: DataTableInstance<TData>,
  column: DataTableColumn<TData>
): CSSProperties | undefined => {
  const side = column.getIsPinned();
  if (!side) return undefined;
  const columns = visibleColumns(table);
  const index = columns.findIndex(({ id }) => id === column.id);
  const outer =
    side === "start" ? columns.slice(0, index) : columns.slice(index + 1);
  const offset = outer
    .filter(other => other.getIsPinned() === side)
    .reduce((sum, other) => sum + other.getSize(), 0);
  return side === "start"
    ? { insetInlineStart: offset }
    : { insetInlineEnd: offset };
};

/** Pinned and fixed columns keep their slot when others are reordered. */
export const isMovable = <TData extends RowData>(
  column: DataTableColumn<TData>
) => !column.getIsPinned() && !column.columnDef.meta?.isFixed;

export const moveColumn = <TData extends RowData>(
  table: DataTableInstance<TData>,
  fromId: string,
  toId: string
) => {
  const ids = table.getAllLeafColumns().map(column => column.id);
  const canMove = (id: string) => {
    const column = table.getColumn(id);
    return column !== undefined && isMovable(column);
  };
  if (!canMove(fromId) || !canMove(toId)) return;
  const movable = ids.filter(canMove);
  const moved = arrayMove(
    movable,
    movable.indexOf(fromId),
    movable.indexOf(toId)
  );
  // Pinned columns keep their slot; the others fill the rest in their new order.
  table.setColumnOrder(
    ids.map(id => (canMove(id) ? moved[movable.indexOf(id)] : id))
  );
};

/** The column a move of `step` would swap with, if there is one. */
export const movableNeighbour = <TData extends RowData>(
  table: DataTableInstance<TData>,
  column: DataTableColumn<TData>,
  step: -1 | 1
): DataTableColumn<TData> | undefined => {
  const columns = visibleColumns(table).filter(isMovable);
  const index = columns.findIndex(({ id }) => id === column.id);
  return index < 0 ? undefined : columns[index + step];
};

export const resizeColumn = <TData extends RowData>(
  table: DataTableInstance<TData>,
  column: DataTableColumn<TData>,
  size: number
) => table.setColumnSizing(sizing => ({ ...sizing, [column.id]: size }));

// Lays the content out unconstrained, inside the cell so it inherits its styles.
const contentWidth = (cell: HTMLElement) => {
  const probe = document.createElement("div");
  probe.className = cell.className;
  probe.style.cssText =
    "position:absolute;visibility:hidden;width:max-content;transform:none";
  probe.append(...[...cell.childNodes].map(node => node.cloneNode(true)));
  cell.append(probe);
  const { width } = probe.getBoundingClientRect();
  probe.remove();
  return width + 1;
};

export const fitColumn = <TData extends RowData>(
  table: DataTableInstance<TData>,
  column: DataTableColumn<TData>,
  element: Element | null | undefined
) => {
  const cells = element
    ?.closest("table")
    ?.querySelectorAll<HTMLElement>("[data-column]");
  const widths = [...(cells ?? [])]
    .filter(cell => cell.dataset.column === column.id)
    .map(contentWidth);
  if (widths.length > 0)
    resizeColumn(
      table,
      column,
      Math.ceil(Math.min(Math.max(...widths), AUTO_FIT_MAX))
    );
};
