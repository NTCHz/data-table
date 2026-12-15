"use no memo";
// The table instance keeps its identity while its getters change, so React
// Compiler would cache stale page values.

import type { DataTableInstance } from "@/hooks/use-data-table";
import { cn } from "@/lib/utils";
import type { RowData } from "@tanstack/react-table";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useId,
  useState,
  type ComponentProps,
  type KeyboardEvent,
} from "react";

const PAGE_SIZE_OPTIONS = [5, 10, 25, 50, 100, 200];
// up to this many pages, every number is shown
const MAX_PAGES_WITHOUT_GAPS = 7;

const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Page numbers to show, with null where pages are skipped. */
const pageList = (current: number, total: number): (number | null)[] => {
  if (total <= MAX_PAGES_WITHOUT_GAPS)
    return Array.from({ length: total }, (_, index) => index + 1);
  const nearby = [current - 1, current, current + 1].filter(
    page => page > 1 && page < total
  );
  return [
    1,
    ...(current > 3 ? [null] : []),
    ...nearby,
    ...(current < total - 2 ? [null] : []),
    total,
  ];
};

type DataTablePaginationProps<TData extends RowData> = {
  table: DataTableInstance<TData>;
  pageSizeOptions?: number[];
};

export const DataTablePagination = <TData extends RowData>({
  table,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
}: DataTablePaginationProps<TData>) => {
  const { pageIndex, pageSize } = table.state.pagination;
  const rowCount = table.getRowCount();
  const pageCount = table.getPageCount();
  if (rowCount === 0) return null;

  const isPastEnd = pageIndex * pageSize >= rowCount;
  const firstRow = isPastEnd ? 0 : pageIndex * pageSize + 1;
  const lastRow = isPastEnd
    ? 0
    : Math.min((pageIndex + 1) * pageSize, rowCount);

  return (
    <div
      data-slot="data-table-pagination"
      className="flex items-center justify-between gap-2 border-t border-border/50 bg-muted/20 px-3 py-2.5 text-muted-foreground"
    >
      <div className="flex items-center gap-3 text-[0.6875rem]">
        <p aria-live="polite" className="whitespace-nowrap tabular-nums">
          <span className="max-sm:hidden">
            {firstRow}–{lastRow} <span className="opacity-60">of</span>{" "}
            {rowCount}
          </span>
          <span className="sm:hidden">
            {pageIndex + 1}/{pageCount}
          </span>
        </p>
        <PageSizeInput
          pageSize={pageSize}
          rowCount={rowCount}
          maxSize={table.options.manualPagination ? undefined : rowCount}
          options={pageSizeOptions}
          onChange={size => table.setPageSize(size)}
        />
      </div>
      <nav aria-label="Pagination" className="flex items-center gap-0.5">
        <PageButton
          aria-label="Previous page"
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          <ChevronLeft aria-hidden className="size-3.5" />
        </PageButton>
        <div className="hidden items-center gap-0.5 px-1 sm:flex">
          {pageList(pageIndex + 1, pageCount).map((page, index) =>
            page === null ? (
              <span
                key={`gap-${index}`}
                aria-hidden
                className="w-7 text-center text-[0.6875rem] opacity-50 select-none"
              >
                ···
              </span>
            ) : (
              <PageButton
                key={page}
                aria-label={`Page ${page}`}
                aria-current={page === pageIndex + 1 ? "page" : undefined}
                onClick={() => table.setPageIndex(page - 1)}
                className="aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
              >
                {page}
              </PageButton>
            )
          )}
        </div>
        <PageButton
          aria-label="Next page"
          disabled={!table.getCanNextPage()}
          onClick={() => table.nextPage()}
        >
          <ChevronRight aria-hidden className="size-3.5" />
        </PageButton>
      </nav>
    </div>
  );
};

const PageButton = ({ className, ...props }: ComponentProps<"button">) => (
  <button
    type="button"
    className={cn(
      "inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-md px-1.5 text-xs font-medium tabular-nums transition-colors hover:bg-muted/60 hover:text-foreground disabled:pointer-events-none disabled:opacity-30",
      FOCUS,
      className
    )}
    {...props}
  />
);

type PageSizeInputProps = {
  pageSize: number;
  rowCount: number;
  /** Offered as "all rows". Left out when a server would have to send them. */
  maxSize?: number;
  options: number[];
  onChange: (size: number) => void;
};

const PageSizeInput = ({
  pageSize,
  rowCount,
  maxSize,
  options,
  onChange,
}: PageSizeInputProps) => {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);

  // Every size above the row count shows the same page, so one of them is enough.
  const largest =
    maxSize ??
    options.filter(size => size >= rowCount).sort((a, b) => a - b)[0];
  const sizes = [
    ...new Set([
      ...options.filter(size => size < rowCount),
      ...(largest ? [largest] : []),
      pageSize,
    ]),
  ]
    .sort((a, b) => a - b)
    .filter(size => String(size).includes(query));

  const open = () => {
    setQuery("");
    setActive(-1);
    setIsOpen(true);
  };

  const commit = (size: number) => {
    setIsOpen(false);
    if (size >= 1 && size !== pageSize) onChange(size);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (step) {
      event.preventDefault();
      if (!isOpen) return open();
      const from = active < 0 && step < 0 ? 0 : active;
      setActive((from + step + sizes.length) % sizes.length || 0);
    } else if (event.key === "Enter" && isOpen) {
      event.preventDefault();
      commit(sizes[active] ?? Number(query));
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      setIsOpen(false);
    }
  };

  return (
    <div className="flex items-center gap-1.5">
      <label htmlFor={id} className="max-sm:sr-only">
        Rows
      </label>
      <div className="relative">
        <input
          id={id}
          role="combobox"
          inputMode="numeric"
          autoComplete="off"
          aria-expanded={isOpen}
          aria-controls={`${id}-list`}
          aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
          value={isOpen ? query : pageSize}
          placeholder={String(pageSize)}
          onClick={() => !isOpen && open()}
          // The iPhone number pad has no Return key: its Done button only blurs.
          onBlur={() => isOpen && commit(Number(query))}
          onKeyDown={onKeyDown}
          onChange={event => {
            const { data } = event.nativeEvent as InputEvent;
            // Closed, the input still shows the current size: start over from the new digit.
            const typed = isOpen ? event.target.value : (data ?? "");
            setQuery(typed.replace(/\D/g, ""));
            setActive(-1);
            setIsOpen(true);
          }}
          className={cn(
            "block h-7 w-18 cursor-pointer rounded-md border bg-foreground/5 pr-6 pl-2 text-xs text-foreground tabular-nums transition-colors placeholder:text-muted-foreground/60 hover:bg-foreground/8 aria-expanded:cursor-text aria-expanded:border-primary/50",
            FOCUS
          )}
        />
        <ChevronDown
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-1.75 right-1 size-3.5 transition-transform",
            isOpen && "rotate-180"
          )}
        />
        {isOpen && sizes.length > 0 && (
          <ul
            id={`${id}-list`}
            role="listbox"
            aria-label="Rows per page"
            // Keeps focus in the input, which would otherwise close the list first.
            onMouseDown={event => event.preventDefault()}
            className="absolute bottom-full left-0 z-50 mb-1 w-full rounded-md border bg-popover p-1 text-xs text-popover-foreground tabular-nums shadow-md"
          >
            {sizes.map((size, index) => (
              <li
                key={size}
                id={`${id}-${index}`}
                role="option"
                aria-selected={size === pageSize}
                onClick={() => commit(size)}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-1 hover:bg-muted aria-selected:bg-primary aria-selected:text-primary-foreground",
                  index === active && "bg-muted ring-1 ring-ring"
                )}
              >
                {size}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
