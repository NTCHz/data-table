"use no memo";
// The table instance keeps its identity while its getters change, so React
// Compiler would cache a stale selection.

import { Button } from "@/components/ui/button";
import { tableLabels } from "@/components/ui/data-table/labels";
import type { DataTableInstance } from "@/components/ui/data-table/use-data-table";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { RowData } from "@tanstack/react-table";
import { Search, X } from "lucide-react";
import { useRef, type ReactNode } from "react";

type DataTableToolbarProps<TData extends RowData> = {
  table: DataTableInstance<TData>;
  /** Shown instead of `children` while rows are selected. */
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export const DataTableToolbar = <TData extends RowData>({
  table,
  actions,
  children,
  className,
}: DataTableToolbarProps<TData>) => {
  const ref = useRef<HTMLDivElement>(null);
  // A server only sends one page, so there the ids are all we know. Otherwise
  // count real rows: ids of deleted rows stay in the selection.
  const selected = table.options.manualPagination
    ? table.getSelectedRowIds().length
    : table.getSelectedRowModel().flatRows.length;
  const isSelecting = actions !== undefined && selected > 0;

  return (
    <div
      ref={ref}
      tabIndex={-1}
      data-slot="data-table-toolbar"
      className={cn(
        // One height for both states, so selecting a row never moves the table.
        "flex min-h-9 flex-wrap items-center gap-2 text-sm outline-none",
        className
      )}
    >
      <p role="status" className={isSelecting ? "font-medium" : "sr-only"}>
        {isSelecting ? tableLabels(table).selected(selected) : ""}
      </p>
      {isSelecting ? (
        <>
          {actions}
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto"
            onClick={() => {
              // This button unmounts, which would drop focus to the body.
              ref.current?.focus();
              table.resetRowSelection(true);
            }}
          >
            <X aria-hidden />
            {tableLabels(table).clearSelection}
          </Button>
        </>
      ) : (
        children
      )}
    </div>
  );
};

type DataTableSearchProps<TData extends RowData> = {
  table: DataTableInstance<TData>;
  placeholder?: string;
  className?: string;
};

export const DataTableSearch = <TData extends RowData>({
  table,
  placeholder = tableLabels(table).search,
  className,
}: DataTableSearchProps<TData>) => (
  <div className={cn("relative w-full max-w-60", className)}>
    <Search
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
    />
    <Input
      type="search"
      aria-label={placeholder}
      placeholder={placeholder}
      className="pl-8"
      value={table.state.globalFilter ?? ""}
      onChange={event => {
        table.setGlobalFilter(event.target.value);
        // TanStack leaves the page alone when a server pages.
        table.setPageIndex(0);
      }}
    />
  </div>
);
