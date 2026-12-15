"use no memo";
// TanStack column and header objects keep their identity while their getters
// change, so React Compiler would cache stale sort, pin and size values.

import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  DataTableColumnDef,
  DataTableInstance,
} from "@/hooks/use-data-table";
import { cn } from "@/lib/utils";
import type { RowData } from "@tanstack/react-table";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  ChevronUp,
  Pin,
  PinOff,
  Settings2,
} from "lucide-react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
const KEYBOARD_RESIZE_STEP = 10;

type Column<TData extends RowData> = ReturnType<
  DataTableInstance<TData>["getAllLeafColumns"]
>[number];

type Header<TData extends RowData> = ReturnType<
  DataTableInstance<TData>["getFlatHeaders"]
>[number];

type WithTable<TData extends RowData> = { table: DataTableInstance<TData> };

const columnLabel = <TData extends RowData>(column: Column<TData>) => {
  const { header } = column.columnDef as DataTableColumnDef<TData>;
  return typeof header === "string" ? header : column.id;
};

const pinStyle = <TData extends RowData>(
  column: Column<TData>
): CSSProperties | undefined => {
  const side = column.getIsPinned();
  if (!side) return undefined;
  return side === "start"
    ? { insetInlineStart: column.getStart("start") }
    : { insetInlineEnd: column.getAfter("end") };
};

type DataTableProps<TData extends RowData> = WithTable<TData> & {
  /** Set a max height here (e.g. `max-h-96`) to scroll rows under the header. */
  className?: string;
  empty?: ReactNode;
};

export const DataTable = <TData extends RowData>({
  table,
  className,
  empty,
}: DataTableProps<TData>) => {
  const rows = table.getRowModel().rows;
  const leafColumns = [
    ...table.getStartVisibleLeafColumns(),
    ...table.getCenterVisibleLeafColumns(),
    ...table.getEndVisibleLeafColumns(),
  ];

  return (
    <div
      data-slot="data-table"
      className={cn(
        "relative w-full overflow-auto rounded-lg border bg-background",
        className
      )}
    >
      {/* Not shadcn's <Table>: its own overflow wrapper would capture the sticky header. */}
      <table
        className="table-fixed text-sm"
        style={{ width: `max(100%, ${table.getTotalSize()}px)` }}
      >
        <colgroup>
          {leafColumns.map(column => (
            <col key={column.id} style={{ width: column.getSize() }} />
          ))}
        </colgroup>
        <TableHeader className="sticky top-0 z-20">
          {table.getHeaderGroups().map(group => (
            <TableRow key={group.id} className="hover:bg-transparent">
              {group.headers.map(header => (
                <HeaderCell key={header.id} table={table} header={header} />
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.map(row => (
            // Opaque row colours: pinned cells inherit them to cover what scrolls below.
            <TableRow
              key={row.id}
              className="bg-background hover:bg-muted has-aria-expanded:bg-muted"
            >
              {row.getVisibleCells().map(cell => (
                <TableCell
                  key={cell.id}
                  style={pinStyle(cell.column)}
                  className={cn(
                    "truncate",
                    cell.column.getIsPinned() && "sticky z-10 bg-inherit"
                  )}
                >
                  <table.FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </table>
      {rows.length === 0 && (
        <div className="sticky left-0">
          {empty ?? (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>No results</EmptyTitle>
                <EmptyDescription>There is nothing to show.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </div>
      )}
    </div>
  );
};

const ARIA_SORT = { asc: "ascending", desc: "descending" } as const;
const SORT_ICON = { asc: ChevronUp, desc: ChevronDown } as const;

const HeaderCell = <TData extends RowData>({
  table,
  header,
}: WithTable<TData> & { header: Header<TData> }) => {
  const { column } = header;
  // shortcut: group headers do not stick, add offsets here if nested columns need pinning
  const isLeaf = header.subHeaders.length === 0;
  const isPinned = isLeaf && column.getIsPinned() !== false;
  const canSort = isLeaf && column.getCanSort();
  const sorted = column.getIsSorted();
  const SortIcon = sorted ? SORT_ICON[sorted] : ChevronsUpDown;
  const label = columnLabel(column);
  const content = header.isPlaceholder ? null : (
    <span className="truncate">
      <table.FlexRender header={header} />
    </span>
  );

  return (
    <TableHead
      colSpan={header.colSpan}
      aria-sort={canSort && sorted ? ARIA_SORT[sorted] : undefined}
      style={isPinned ? pinStyle(column) : undefined}
      className={cn(
        // A collapsed row border scrolls away from a sticky header; the shadow stays.
        "group/head relative bg-background shadow-[inset_0_-1px_0_var(--border)]",
        isPinned && "sticky z-10"
      )}
    >
      <div className="flex items-center gap-1">
        {canSort ? (
          <button
            type="button"
            onClick={column.getToggleSortingHandler()}
            className="flex min-w-0 items-center gap-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {content}
            <SortIcon
              aria-hidden
              className={cn(
                "size-3.5 shrink-0",
                !sorted && "text-muted-foreground"
              )}
            />
          </button>
        ) : (
          content
        )}
        {isLeaf && column.getCanPin() && (
          <button
            type="button"
            aria-label={isPinned ? `Unpin ${label}` : `Pin ${label}`}
            onClick={() => column.pin(isPinned ? false : "start")}
            className={cn(
              "ml-auto shrink-0 rounded-sm p-0.5 outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring",
              !isPinned &&
                "text-muted-foreground opacity-0 group-hover/head:opacity-100 pointer-coarse:opacity-100"
            )}
          >
            {isPinned ? (
              <PinOff aria-hidden className="size-3.5" />
            ) : (
              <Pin aria-hidden className="size-3.5" />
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

const ResizeHandle = <TData extends RowData>({
  table,
  header,
  label,
}: WithTable<TData> & { header: Header<TData>; label: string }) => {
  const { column } = header;

  const onKeyDown = (event: KeyboardEvent) => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    table.setColumnSizing(sizing => ({
      ...sizing,
      [column.id]: column.getSize() + direction * KEYBOARD_RESIZE_STEP,
    }));
  };

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={`Resize ${label}`}
      aria-valuenow={column.getSize()}
      aria-valuemin={column.columnDef.minSize}
      aria-valuemax={column.columnDef.maxSize}
      onMouseDown={header.getResizeHandler()}
      onTouchStart={header.getResizeHandler()}
      onDoubleClick={() => column.resetSize()}
      onKeyDown={onKeyDown}
      className={cn(
        "absolute inset-y-0 end-0 w-1.5 cursor-col-resize touch-none outline-none select-none hover:bg-ring focus-visible:bg-ring",
        column.getIsResizing() && "bg-ring"
      )}
    />
  );
};

export const DataTableColumnToggle = <TData extends RowData>({
  table,
}: WithTable<TData>) => (
  <DropdownMenu>
    {/* Styled directly: Radix and Base UI disagree on asChild vs render. */}
    <DropdownMenuTrigger
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      <Settings2 aria-hidden />
      Columns
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-44">
      {table
        .getAllLeafColumns()
        .filter(column => column.getCanHide())
        .map(column => (
          <DropdownMenuCheckboxItem
            key={column.id}
            checked={column.getIsVisible()}
            onCheckedChange={visible => column.toggleVisibility(visible)}
          >
            {columnLabel(column)}
          </DropdownMenuCheckboxItem>
        ))}
    </DropdownMenuContent>
  </DropdownMenu>
);

export const DataTablePagination = <TData extends RowData>({
  table,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
}: WithTable<TData> & { pageSizeOptions?: number[] }) => {
  const { pageIndex, pageSize } = table.state.pagination;
  const rowCount = table.getRowCount();
  const isPastEnd = pageIndex * pageSize >= rowCount;
  const firstRow = isPastEnd ? 0 : pageIndex * pageSize + 1;
  const lastRow = isPastEnd
    ? 0
    : Math.min((pageIndex + 1) * pageSize, rowCount);
  const sizes = [...new Set([...pageSizeOptions, pageSize])].sort(
    (a, b) => a - b
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <p aria-live="polite" className="tabular-nums">
        {firstRow}–{lastRow} of {rowCount}
      </p>
      <div className="flex items-center gap-2">
        <NativeSelect
          aria-label="Rows per page"
          value={pageSize}
          onChange={event => table.setPageSize(Number(event.target.value))}
        >
          {sizes.map(size => (
            <NativeSelectOption key={size} value={size}>
              {size} rows
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <Button
          variant="outline"
          size="icon"
          aria-label="Previous page"
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          <ChevronLeft aria-hidden />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="Next page"
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
        >
          <ChevronRight aria-hidden />
        </Button>
      </div>
    </div>
  );
};
