"use no memo";
// TanStack column and header objects keep their identity while their getters
// change, so React Compiler would cache stale sort, pin and size values.

import { buttonVariants } from "@/components/ui/button";
import {
  columnLabel,
  DataTableHeaderCell,
  moveColumn,
  pinStyle,
  visibleColumns,
} from "@/components/ui/data-table-header";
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
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { DataTableInstance } from "@/hooks/use-data-table";
import { cn } from "@/lib/utils";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  horizontalListSortingStrategy,
  SortableContext,
} from "@dnd-kit/sortable";
import type { RowData } from "@tanstack/react-table";
import { Inbox, Settings2 } from "lucide-react";
import { useId, type MouseEvent, type ReactNode } from "react";

// measured: one line of text-sm with py-3 and the row border
const ROW_HEIGHT = 45;
// px the pointer travels before a click on a header becomes a drag
const DRAG_DISTANCE = 6;

// Base UI renders checkboxes and switches as spans, so tag names are not enough.
const INTERACTIVE =
  "a, button, input, select, textarea, label, [role=button], [role=checkbox], [role=switch], [role=radio], [role=combobox], [role=slider]";

const inOrder = <T,>(items: T[], rank: (item: T) => number) =>
  [...items].sort((a, b) => rank(a) - rank(b));

type DataTableProps<TData extends RowData> = {
  table: DataTableInstance<TData>;
  /** Set a max height here (e.g. `max-h-96`) to scroll rows under the header. */
  className?: string;
  empty?: ReactNode;
  /** Footer of the table, usually `<DataTablePagination>`. */
  children?: ReactNode;
  /** Reserves space for this many rows, so a short last page keeps its height. */
  minRows?: number;
  enableColumnReorder?: boolean;
  onRowClick?: (row: TData) => void;
};

export const DataTable = <TData extends RowData>({
  table,
  className,
  empty,
  children,
  minRows = 0,
  enableColumnReorder = true,
  onRowClick,
}: DataTableProps<TData>) => {
  // Without a fixed id, dnd-kit's own counter breaks hydration.
  const dndId = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_DISTANCE },
    })
  );
  const { rows } = table.getRowModel();
  const columns = visibleColumns(table);
  const order = new Map(columns.map((column, index) => [column.id, index]));
  const position = (id: string) => order.get(id) ?? Infinity;
  const headerGroups = table.getHeaderGroups();
  const canReorder = enableColumnReorder && headerGroups.length === 1;
  const missingRows = rows.length > 0 ? Math.max(minRows - rows.length, 0) : 0;

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id)
      moveColumn(table, String(active.id), String(over.id));
  };

  const onClickRow = (event: MouseEvent<HTMLElement>, row: TData) => {
    const target = event.target as HTMLElement;
    // Clicks in a menu or dialog opened from a cell bubble here through React.
    if (!event.currentTarget.contains(target)) return;
    if (!target.closest(INTERACTIVE)) onRowClick?.(row);
  };

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      modifiers={[({ transform }) => ({ ...transform, y: 0 })]}
      onDragEnd={onDragEnd}
    >
      <div
        data-slot="data-table"
        // min-w-0: as a grid or flex item it would otherwise grow to the table's full width
        className="w-full min-w-0 rounded-lg border bg-card text-card-foreground"
      >
        <div
          data-slot="data-table-scroll"
          className={cn(
            "isolate overflow-auto rounded-t-[calc(var(--radius-lg)-1px)]",
            !children &&
              rows.length > 0 &&
              "rounded-b-[calc(var(--radius-lg)-1px)]",
            className
          )}
        >
          {/* Not shadcn's <Table>: its own overflow wrapper would capture the sticky header. */}
          <table
            className="table-fixed text-sm"
            style={{ width: `max(100%, ${table.getTotalSize()}px)` }}
          >
            <colgroup>
              {columns.map(column => (
                <col key={column.id} style={{ width: column.getSize() }} />
              ))}
            </colgroup>
            <TableHeader className="sticky top-0 z-20">
              <SortableContext
                items={columns
                  .filter(column => !column.getIsPinned())
                  .map(column => column.id)}
                strategy={horizontalListSortingStrategy}
              >
                {headerGroups.map(group => (
                  <TableRow key={group.id} className="hover:bg-transparent">
                    {inOrder(group.headers, header =>
                      Math.min(
                        ...header
                          .getLeafHeaders()
                          .map(leaf => position(leaf.column.id))
                      )
                    ).map(header => (
                      <DataTableHeaderCell
                        key={header.id}
                        table={table}
                        header={header}
                        canReorder={canReorder}
                      />
                    ))}
                  </TableRow>
                ))}
              </SortableContext>
            </TableHeader>
            <TableBody>
              {rows.map(row => (
                <TableRow
                  key={row.id}
                  {...(onRowClick && {
                    tabIndex: 0,
                    onClick: event => onClickRow(event, row.original),
                    onKeyDown: event => {
                      if (
                        event.key === "Enter" &&
                        event.target === event.currentTarget
                      )
                        onRowClick(row.original);
                    },
                  })}
                  className={cn(
                    // Opaque: pinned cells inherit it to cover what scrolls below.
                    "border-border/30 bg-card hover:bg-card has-aria-expanded:bg-muted",
                    onRowClick &&
                      "cursor-pointer outline-none hover:bg-[color-mix(in_oklab,var(--primary)_8%,var(--card))] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  )}
                >
                  {inOrder(row.getVisibleCells(), cell =>
                    position(cell.column.id)
                  ).map(cell => (
                    <TableCell
                      key={cell.id}
                      data-column={cell.column.id}
                      style={pinStyle(table, cell.column)}
                      className={cn(
                        "truncate border-r border-border/30 px-4 py-3 last:border-r-0",
                        cell.column.getIsPinned() && "sticky z-10 bg-inherit"
                      )}
                    >
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
              {missingRows > 0 && (
                <tr aria-hidden>
                  <td
                    colSpan={columns.length}
                    style={{ height: missingRows * ROW_HEIGHT }}
                  />
                </tr>
              )}
            </TableBody>
          </table>
        </div>
        {rows.length === 0 &&
          (empty ?? (
            <Empty className="min-h-65">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="size-10 [&_svg]:size-6!">
                  <Inbox aria-hidden strokeWidth={1.5} />
                </EmptyMedia>
                <EmptyTitle>No data available</EmptyTitle>
                <EmptyDescription className="text-xs">
                  Data will appear here when available
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ))}
        {children}
      </div>
    </DndContext>
  );
};

export const DataTableColumnToggle = <TData extends RowData>({
  table,
}: {
  table: DataTableInstance<TData>;
}) => (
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
