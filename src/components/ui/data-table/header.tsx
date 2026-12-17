"use no memo";
// TanStack column and header objects keep their identity while their getters
// change, so React Compiler would cache stale sort, pin and size values.

import { DataTableColumnMenu } from "@/components/ui/data-table/column-menu";
import {
  columnLabel,
  fitColumn,
  isMovable,
  movableNeighbour,
  moveColumn,
  pinStyle,
  resizeColumn,
} from "@/components/ui/data-table/columns";
import { tableLabels } from "@/components/ui/data-table/labels";
import type {
  DataTableHeader,
  DataTableInstance,
} from "@/components/ui/data-table/use-data-table";
import { TableHead } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useSortable } from "@dnd-kit/sortable";
import type { RowData } from "@tanstack/react-table";
import { ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react";
import type { KeyboardEvent } from "react";

const KEYBOARD_RESIZE_STEP = 10;

const ARIA_SORT = { asc: "ascending", desc: "descending" } as const;
const SORT_ICON = { asc: ChevronUp, desc: ChevronDown } as const;

type WithTable<TData extends RowData> = { table: DataTableInstance<TData> };

const ALIGN = {
  start: undefined,
  center: "justify-center",
  // icons go first, so the label ends where the numbers do
  end: "flex-row-reverse",
} as const;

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
    const step = ({ ArrowLeft: -1, ArrowRight: 1 } as const)[event.key];
    if (!canMove || !event.altKey || !step) return;
    event.preventDefault();
    const neighbour = movableNeighbour(table, column, step);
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
          "select-none hover:text-(--dt-header-strong) hover:after:bg-current/4",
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
        {isLeaf && (
          <DataTableColumnMenu
            table={table}
            column={column}
            canReorder={canReorder}
          />
        )}
      </div>
      {isLeaf && column.getCanResize() && (
        <ResizeHandle table={table} header={header} label={label} />
      )}
    </TableHead>
  );
};

const ResizeHandle = <TData extends RowData>({
  table,
  header,
  label,
}: WithTable<TData> & { header: DataTableHeader<TData>; label: string }) => {
  const { column } = header;
  const labels = tableLabels(table);

  const onKeyDown = (event: KeyboardEvent) => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction || event.altKey) return;
    event.preventDefault();
    resizeColumn(
      table,
      column,
      column.getSize() + direction * KEYBOARD_RESIZE_STEP
    );
  };

  return (
    <div
      role="separator"
      tabIndex={0}
      title={labels.resizeHint}
      aria-orientation="vertical"
      aria-label={labels.resize(label)}
      aria-valuenow={column.getSize()}
      aria-valuemin={column.columnDef.minSize}
      aria-valuemax={column.columnDef.maxSize}
      onPointerDown={event => event.stopPropagation()}
      onMouseDown={header.getResizeHandler()}
      onTouchStart={header.getResizeHandler()}
      onDoubleClick={event => fitColumn(table, column, event.currentTarget)}
      onKeyDown={onKeyDown}
      className={cn(
        "absolute inset-y-0 end-0 z-10 w-1 cursor-col-resize touch-none outline-none select-none hover:bg-(--dt-header-active)/50 focus-visible:bg-(--dt-header-active)/50 pointer-coarse:w-2",
        column.getIsResizing() && "bg-(--dt-header-active)/70"
      )}
    />
  );
};
