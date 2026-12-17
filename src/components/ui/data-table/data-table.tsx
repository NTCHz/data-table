"use no memo";
// TanStack column and header objects keep their identity while their getters
// change, so React Compiler would cache stale sort, pin and size values.

import { Button, buttonVariants } from "@/components/ui/button";
import {
  columnLabel,
  isMovable,
  moveColumn,
  pinStyle,
  visibleColumns,
} from "@/components/ui/data-table/columns";
import { DataTableHeaderCell } from "@/components/ui/data-table/header";
import { tableLabels } from "@/components/ui/data-table/labels";
import {
  CARD_GAP,
  rowHeight,
  tableTokens,
  type DataTableAppearance,
  type DataTableDensity,
  type DataTableVariant,
} from "@/components/ui/data-table/styles";
import {
  resetColumnLayout,
  type DataTableInstance,
} from "@/components/ui/data-table/use-data-table";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
import { useEffect, useId, type MouseEvent, type ReactNode } from "react";

// px the pointer travels before a click on a header becomes a drag
const DRAG_DISTANCE = 6;

const silent = () => undefined;

// dnd-kit announces drags in English, with instructions for keys that do nothing
// here. Only a pointer can drag: the header menu and Alt+Arrow are for everyone else.
const DND_ACCESSIBILITY = {
  announcements: {
    onDragStart: silent,
    onDragOver: silent,
    onDragEnd: silent,
    onDragCancel: silent,
  },
  screenReaderInstructions: { draggable: "" },
};

// Base UI renders checkboxes and switches as spans, so tag names are not enough.
const INTERACTIVE =
  "a, button, input, select, textarea, label, [role=button], [role=checkbox], [role=switch], [role=radio], [role=combobox], [role=slider], [data-column=select]";

const inOrder = <T,>(items: T[], rank: (item: T) => number) =>
  [...items].sort((a, b) => rank(a) - rank(b));

const IS_FRAMED: Record<DataTableVariant, boolean> = {
  grid: true,
  lines: true,
  striped: true,
  minimal: false,
  cards: false,
};

const ALIGN = {
  start: undefined,
  center: "text-center",
  end: "text-end tabular-nums",
} as const;

// More than a screenful of placeholders says nothing extra.
const MAX_SKELETON_ROWS = 10;

// A tooltip only where the text is cut, so screen readers don't hear it twice.
const showFullText = ({ currentTarget: cell }: MouseEvent<HTMLElement>) => {
  const cut = [cell, ...cell.querySelectorAll<HTMLElement>("*")].filter(
    element =>
      element.scrollWidth > element.clientWidth &&
      // sr-only text is a clipped 1px box
      element.clientWidth > 1 &&
      (element === cell || getComputedStyle(element).overflowX === "hidden")
  );
  cell.title = cut
    .filter(element => !cut.some(x => x !== element && x.contains(element)))
    .map(element => element.textContent)
    .join("\n");
};

const focusTable = ({ currentTarget }: MouseEvent<HTMLElement>) =>
  currentTarget.closest<HTMLElement>("[data-slot=data-table]")?.focus();

// Without any page settings TanStack quietly shows the first ten rows.
const useHiddenRowsWarning = <TData extends RowData>(
  table: DataTableInstance<TData>,
  hasFooter: boolean
) => {
  const { atoms, initialState, manualPagination, onPaginationChange, state } =
    table.options;
  const isHiding =
    !hasFooter &&
    !manualPagination &&
    !initialState?.pagination &&
    !state?.pagination &&
    !atoms?.pagination &&
    !onPaginationChange &&
    table.getPrePaginatedRowModel().rows.length >
      table.state.pagination.pageSize;
  useEffect(() => {
    // The pager may also sit outside the table.
    if (
      isHiding &&
      !document.querySelector("[data-slot=data-table-pagination]")
    )
      console.warn(
        "data-table: only the first page of rows shows. Add <DataTablePagination> inside <DataTable>, or set manualPagination: true to show every row."
      );
  }, [isHiding]);
};

type DataTableProps<TData extends RowData> = {
  table: DataTableInstance<TData>;
  /** Names the table for screen readers. */
  "aria-label"?: string;
  /** Placeholder rows on the first load, a progress bar once there are rows. */
  isLoading?: boolean;
  /** What went wrong, and a way to retry. Rows already loaded stay. */
  error?: ReactNode;
  /** Layout: lines, stripes, no frame, or one card per row. */
  variant?: DataTableVariant;
  /** Colours, all taken from your theme. */
  appearance?: DataTableAppearance;
  density?: DataTableDensity;
  /** Set to false inside a card, which has its own border and corners. */
  framed?: boolean;
  /** Set a max height here (e.g. `max-h-96`) to scroll rows under the header. */
  className?: string;
  /** Shown when there is no data. A search without matches has its own message. */
  empty?: ReactNode;
  /** Footer of the table, usually `<DataTablePagination>`. */
  children?: ReactNode;
  /** Reserves space for this many rows, so a short last page keeps its height. */
  minRows?: number;
  enableColumnReorder?: boolean;
  onRowClick?: (row: TData) => void;
  /** Classes for a row. Cells cover its background: set `--dt-tint` to colour it. */
  rowClassName?: (row: TData) => string | undefined;
};

export const DataTable = <TData extends RowData>({
  table,
  "aria-label": label,
  isLoading = false,
  error,
  variant = "grid",
  appearance = "default",
  density = "default",
  framed = true,
  className,
  empty,
  children,
  minRows = 0,
  enableColumnReorder = true,
  onRowClick,
  rowClassName,
}: DataTableProps<TData>) => {
  // Without a fixed id, dnd-kit's own counter breaks hydration.
  const dndId = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_DISTANCE },
    })
  );
  const labels = tableLabels(table);
  useHiddenRowsWarning(table, Boolean(children));
  const { rows } = table.getRowModel();
  const columns = visibleColumns(table);
  const order = new Map(columns.map((column, index) => [column.id, index]));
  const position = (id: string) => order.get(id) ?? Infinity;
  const isCards = variant === "cards";
  const isFramed = framed && IS_FRAMED[variant];
  const headerGroups = table.getHeaderGroups();
  const canReorder = enableColumnReorder && headerGroups.length === 1;
  const missingRows = rows.length > 0 ? Math.max(minRows - rows.length, 0) : 0;

  const hasRows = rows.length > 0;
  const isEmpty = !hasRows && !isLoading && !error;
  const rowCount = table.getRowCount();
  const query = table.state.globalFilter;
  const hasFilters = table.state.columnFilters.length > 0;
  const hasNoMatches =
    isEmpty && rowCount === 0 && (Boolean(query) || hasFilters);
  // The current page no longer exists, e.g. after a server deleted rows.
  const isPastEnd = isEmpty && rowCount > 0;
  const skeletonRows =
    isLoading && !hasRows
      ? Math.min(table.state.pagination.pageSize, MAX_SKELETON_ROWS)
      : 0;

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
      accessibility={DND_ACCESSIBILITY}
      sensors={sensors}
      modifiers={[({ transform }) => ({ ...transform, y: 0 })]}
      onDragEnd={onDragEnd}
    >
      <div
        data-slot="data-table"
        tabIndex={-1}
        data-variant={variant}
        style={tableTokens(variant, appearance, density)}
        // min-w-0: as a grid or flex item it would otherwise grow to the table's full width
        className={cn(
          "group/table relative w-full min-w-0 text-card-foreground outline-none",
          isFramed && "rounded-lg border",
          IS_FRAMED[variant] && appearance !== "glass" && "bg-card",
          appearance === "glass" && "backdrop-blur-xl",
          appearance === "glass" && framed && "rounded-lg"
        )}
      >
        <div
          data-slot="data-table-scroll"
          aria-busy={isLoading}
          className={cn(
            "isolate overflow-auto",
            isFramed && "rounded-t-[calc(var(--radius-lg)-1px)]",
            isFramed &&
              !children &&
              rows.length > 0 &&
              "rounded-b-[calc(var(--radius-lg)-1px)]",
            className
          )}
        >
          {/* Not shadcn's <Table>: its own overflow wrapper would capture the sticky header. */}
          <table
            aria-label={label}
            className={cn("table-fixed text-sm", isCards && "border-separate")}
            style={{
              width: `max(100%, ${table.getTotalSize()}px)`,
              borderSpacing: isCards ? `0 ${CARD_GAP}px` : undefined,
            }}
          >
            <colgroup>
              {columns.map(column => (
                <col key={column.id} style={{ width: column.getSize() }} />
              ))}
            </colgroup>
            <TableHeader className="sticky top-0 z-20">
              <SortableContext
                items={columns.filter(isMovable).map(column => column.id)}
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
                  data-state={row.getIsSelected() ? "selected" : undefined}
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
                    // Cells paint --dt-fill, so card corners and pinned cells stay clean.
                    "border-border/30 [--dt-fill:var(--dt-row)] [--dt-row:var(--dt-surface)] even:[--dt-row:var(--dt-stripe)] hover:bg-transparent has-aria-expanded:bg-transparent has-aria-expanded:[--dt-fill:var(--muted)] data-[state=selected]:bg-transparent data-[state=selected]:[--dt-row:color-mix(in_oklab,var(--primary)_14%,var(--dt-surface))]",
                    onRowClick &&
                      "group/row cursor-pointer outline-none hover:[--dt-fill:color-mix(in_oklab,var(--primary)_8%,var(--dt-row))]",
                    rowClassName?.(row.original)
                  )}
                >
                  {inOrder(row.getVisibleCells(), cell =>
                    position(cell.column.id)
                  ).map(cell => (
                    <TableCell
                      key={cell.id}
                      data-column={cell.column.id}
                      style={pinStyle(table, cell.column)}
                      onMouseEnter={showFullText}
                      className={cn(
                        // No colour transition: switching theme would leave dark rows on a light page.
                        "truncate border-r-(length:--dt-line-width) border-r-(--dt-column-line) bg-(--dt-fill) bg-[image:linear-gradient(var(--dt-tint,transparent),var(--dt-tint,transparent))] px-(--dt-x) py-(--dt-y) last:border-r-0",
                        // On the cells: their background would cover a ring on the row.
                        "group-focus-visible/row:shadow-[inset_0_2px_var(--ring),inset_0_-2px_var(--ring)] group-focus-visible/row:first:shadow-[inset_0_2px_var(--ring),inset_0_-2px_var(--ring),inset_2px_0_var(--ring)] group-focus-visible/row:last:shadow-[inset_0_2px_var(--ring),inset_0_-2px_var(--ring),inset_-2px_0_var(--ring)]",
                        ALIGN[cell.column.columnDef.meta?.align ?? "start"],
                        isCards &&
                          "border-y border-y-border first:rounded-l-lg first:border-l first:border-l-border last:rounded-r-lg last:border-r last:border-r-border",
                        cell.column.getIsPinned() &&
                          // A see-through fill over an opaque base, so scrolled cells never show.
                          "sticky z-10 bg-card bg-[image:linear-gradient(var(--dt-tint,transparent),var(--dt-tint,transparent)),linear-gradient(var(--dt-fill),var(--dt-fill))]"
                      )}
                    >
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
              {Array.from({ length: skeletonRows }, (_, index) => (
                <TableRow
                  key={index}
                  aria-hidden
                  className="border-border/30 hover:bg-transparent"
                >
                  {columns.map(column => (
                    <TableCell
                      key={column.id}
                      className="px-(--dt-x) py-(--dt-y)"
                    >
                      <div className="flex h-5 items-center">
                        <div className="h-3 w-2/3 animate-pulse rounded bg-foreground/10 motion-reduce:animate-none" />
                      </div>
                    </TableCell>
                  ))}
                </TableRow>
              ))}
              {missingRows > 0 && (
                <tr aria-hidden>
                  <td
                    colSpan={columns.length}
                    style={{
                      height:
                        missingRows * rowHeight(variant, density) -
                        (isCards ? CARD_GAP : 0),
                    }}
                  />
                </tr>
              )}
            </TableBody>
          </table>
        </div>
        {isLoading && hasRows && (
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 z-30 h-0.5 animate-pulse rounded-full bg-primary"
          />
        )}
        <p role="status" className="sr-only">
          {isLoading ? labels.loading : hasNoMatches ? labels.noMatches : ""}
        </p>
        {error && (
          <div
            role="alert"
            onClick={event => {
              // A retry button usually unmounts, which would drop focus to the body.
              if ((event.target as HTMLElement).closest("button"))
                focusTable(event);
            }}
            className="flex flex-wrap items-center justify-center gap-3 border-t border-border/50 p-4 text-sm text-destructive"
          >
            {error}
          </div>
        )}
        {hasNoMatches && (
          <Empty className="min-h-65">
            <EmptyHeader>
              <EmptyTitle>{labels.noMatches}</EmptyTitle>
              <EmptyDescription className="text-xs">
                {hasFilters
                  ? labels.noMatchesFilterHint
                  : labels.noMatchesHint(String(query))}
              </EmptyDescription>
            </EmptyHeader>
            <Button
              variant="outline"
              size="sm"
              onClick={event => {
                focusTable(event);
                if (query) table.setGlobalFilter("");
                if (hasFilters) table.resetColumnFilters(true);
                table.setPageIndex(0);
              }}
            >
              {hasFilters ? labels.clearFilters : labels.clearSearch}
            </Button>
          </Empty>
        )}
        {isPastEnd && (
          <Empty className="min-h-65">
            <EmptyHeader>
              <EmptyTitle>{labels.emptyPage}</EmptyTitle>
            </EmptyHeader>
            <Button
              variant="outline"
              size="sm"
              onClick={event => {
                focusTable(event);
                table.setPageIndex(0);
              }}
            >
              {labels.firstPage}
            </Button>
          </Empty>
        )}
        {isEmpty &&
          !hasNoMatches &&
          !isPastEnd &&
          (empty ?? (
            <Empty className="min-h-65">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="size-10 [&_svg]:size-6!">
                  <Inbox aria-hidden strokeWidth={1.5} />
                </EmptyMedia>
                <EmptyTitle>{labels.empty}</EmptyTitle>
                <EmptyDescription className="text-xs">
                  {labels.emptyHint}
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
      {tableLabels(table).columns}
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
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={() => resetColumnLayout(table)}>
        {tableLabels(table).resetColumns}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);
