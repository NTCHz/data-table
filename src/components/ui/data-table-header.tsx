"use no memo";
// TanStack column and header objects keep their identity while their getters
// change, so React Compiler would cache stale sort, pin and size values.

import { TableHead } from "@/components/ui/table";
import type {
  DataTableColumn,
  DataTableColumnDef,
  DataTableHeader,
  DataTableInstance,
} from "@/hooks/use-data-table";
import { cn } from "@/lib/utils";
import { arrayMove, useSortable } from "@dnd-kit/sortable";
import type { RowData } from "@tanstack/react-table";
import {
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  Pin,
  PinOff,
} from "lucide-react";
import type { CSSProperties, KeyboardEvent, MouseEvent } from "react";

const KEYBOARD_RESIZE_STEP = 10;
const AUTO_FIT_MAX = 600;

const ARIA_SORT = { asc: "ascending", desc: "descending" } as const;
const SORT_ICON = { asc: ChevronUp, desc: ChevronDown } as const;

type WithTable<TData extends RowData> = { table: DataTableInstance<TData> };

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

const ALIGN = {
  start: undefined,
  center: "justify-center",
  // icons go first, so the label ends where the numbers do
  end: "flex-row-reverse",
} as const;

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

type HeaderCellProps<TData extends RowData> = WithTable<TData> & {
  header: DataTableHeader<TData>;
  canReorder: boolean;
};

export const DataTableHeaderCell = <TData extends RowData>({
  table,
  header,
  canReorder,
}: HeaderCellProps<TData>) => {
  const { column } = header;
  // shortcut: group headers do not stick, add offsets here if nested columns need pinning
  const isLeaf = header.subHeaders.length === 0;
  const isPinned = isLeaf && column.getIsPinned() !== false;
  const canSort = isLeaf && column.getCanSort();
  const canMove = canReorder && isMovable(column);
  const align = column.columnDef.meta?.align ?? "start";
  const sorted = column.getIsSorted();
  const SortIcon = sorted ? SORT_ICON[sorted] : ChevronsUpDown;
  const label = columnLabel(column);
  const { listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: column.id,
      disabled: { draggable: !canMove, droppable: !canMove },
    });

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!canMove || !event.altKey || !step) return;
    event.preventDefault();
    const columns = visibleColumns(table).filter(isMovable);
    const index = columns.findIndex(({ id }) => id === column.id);
    const neighbour = columns[index + step];
    if (neighbour) moveColumn(table, column.id, neighbour.id);
  };

  const content = header.isPlaceholder ? null : (
    <span className="truncate">
      <table.FlexRender header={header} />
    </span>
  );

  return (
    <TableHead
      ref={setNodeRef}
      colSpan={header.colSpan}
      data-column={isLeaf ? column.id : undefined}
      aria-sort={canSort && sorted ? ARIA_SORT[sorted] : undefined}
      // Only the pointer listeners: dnd-kit's attributes would turn the header into a button.
      {...listeners}
      onKeyDown={onKeyDown}
      style={{
        ...(isPinned && pinStyle(table, column)),
        transform: transform ? `translateX(${transform.x}px)` : undefined,
        transition,
      }}
      className={cn(
        // A collapsed row border scrolls away from a sticky header; the shadow stays.
        "group/head relative h-(--dt-header-height) border-r-(length:--dt-line-width) border-r-(--dt-header-line) bg-(--dt-header) px-(--dt-x) text-xs font-semibold tracking-wider text-(--dt-header-fg) uppercase shadow-[inset_0_-1px_0_color-mix(in_oklab,var(--border)_50%,transparent)] last:border-r-0",
        "group-data-[variant=cards]/table:shadow-none group-data-[variant=cards]/table:first:rounded-l-lg group-data-[variant=cards]/table:last:rounded-r-lg",
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit]",
        canSort &&
          "transition-colors select-none hover:text-(--dt-header-strong) hover:after:bg-current/4",
        sorted &&
          "text-(--dt-header-active) after:bg-current/5 hover:text-(--dt-header-active)",
        canMove && "touch-none",
        isPinned && "sticky z-10",
        isDragging && "z-20 shadow-lg ring-1 ring-primary/40"
      )}
    >
      <div className={cn("flex items-center gap-1.5", ALIGN[align])}>
        {canSort ? (
          <button
            type="button"
            onClick={column.getToggleSortingHandler()}
            className={cn(
              // ::before stretches the click target over the whole header
              "flex min-w-0 cursor-pointer items-center gap-1.5 tracking-[inherit] uppercase outline-none before:absolute before:inset-0 focus-visible:before:ring-2 focus-visible:before:ring-current focus-visible:before:ring-inset",
              align === "end" && "flex-row-reverse",
              canMove && "active:cursor-grabbing"
            )}
          >
            {content}
            <SortIcon
              aria-hidden
              className={cn("size-3 shrink-0", !sorted && "opacity-30")}
            />
          </button>
        ) : (
          content
        )}
        {isLeaf && column.getCanPin() && (
          <button
            type="button"
            aria-label={isPinned ? `Unpin ${label}` : `Pin ${label}`}
            title={isPinned ? "Unpin column" : "Pin column"}
            onPointerDown={event => event.stopPropagation()}
            onClick={() => column.pin(isPinned ? false : "start")}
            className={cn(
              "relative z-1 shrink-0 cursor-pointer rounded p-0.5 transition-colors outline-none hover:text-(--dt-header-strong) focus-visible:ring-2 focus-visible:ring-current",
              isPinned
                ? "text-(--dt-header-active)"
                : // Out of the flow while hidden, so it takes no width from the label.
                  "text-current/60 pointer-fine:absolute pointer-fine:inset-y-0 pointer-fine:my-auto pointer-fine:h-fit pointer-fine:bg-(--dt-header) pointer-fine:opacity-0 pointer-fine:group-hover/head:opacity-100 pointer-fine:focus-visible:opacity-100",
              { start: "ml-auto", center: "", end: "mr-auto" }[align],
              !isPinned &&
                (align === "end"
                  ? "pointer-fine:left-1.5"
                  : "pointer-fine:right-1.5")
            )}
          >
            {isPinned ? (
              <PinOff aria-hidden className="size-3" />
            ) : (
              <Pin aria-hidden className="size-3" />
            )}
          </button>
        )}
      </div>
      {isLeaf && column.getCanResize() && (
        <ResizeHandle table={table} header={header} label={label} />
      )}
    </TableHead>
  );
};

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

const ResizeHandle = <TData extends RowData>({
  table,
  header,
  label,
}: WithTable<TData> & { header: DataTableHeader<TData>; label: string }) => {
  const { column } = header;
  const setSize = (size: number) =>
    table.setColumnSizing(sizing => ({ ...sizing, [column.id]: size }));

  const onKeyDown = (event: KeyboardEvent) => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction || event.altKey) return;
    event.preventDefault();
    setSize(column.getSize() + direction * KEYBOARD_RESIZE_STEP);
  };

  const fitToContent = (event: MouseEvent<HTMLElement>) => {
    const cells = event.currentTarget
      .closest("table")
      ?.querySelectorAll<HTMLElement>("[data-column]");
    const widths = [...(cells ?? [])]
      .filter(cell => cell.dataset.column === column.id)
      .map(contentWidth);
    setSize(Math.ceil(Math.min(Math.max(...widths), AUTO_FIT_MAX)));
  };

  return (
    <div
      role="separator"
      tabIndex={0}
      title="Drag to resize, double-click to fit"
      aria-orientation="vertical"
      aria-label={`Resize ${label}`}
      aria-valuenow={column.getSize()}
      aria-valuemin={column.columnDef.minSize}
      aria-valuemax={column.columnDef.maxSize}
      onPointerDown={event => event.stopPropagation()}
      onMouseDown={header.getResizeHandler()}
      onTouchStart={header.getResizeHandler()}
      onDoubleClick={fitToContent}
      onKeyDown={onKeyDown}
      className={cn(
        "absolute inset-y-0 end-0 z-10 w-1 cursor-col-resize touch-none outline-none select-none hover:bg-(--dt-header-active)/50 focus-visible:bg-(--dt-header-active)/50 pointer-coarse:w-3",
        column.getIsResizing() && "bg-(--dt-header-active)/70"
      )}
    />
  );
};
