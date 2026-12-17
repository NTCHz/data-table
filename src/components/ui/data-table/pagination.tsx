"use no memo";
// The table instance keeps its identity while its getters change, so React
// Compiler would cache stale page values.

import {
  tableLabels,
  type DataTableLabels,
} from "@/components/ui/data-table/labels";
import type { DataTableInstance } from "@/components/ui/data-table/use-data-table";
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

const BAR =
  "flex max-sm:flex-wrap items-center justify-between gap-2 border-t border-border/50 bg-[var(--dt-footer,color-mix(in_oklab,var(--muted)_20%,transparent))] px-3 py-2.5 text-muted-foreground group-data-[variant=cards]/table:border-t-0 group-data-[variant=cards]/table:px-1";

type DataTablePaginationProps<TData extends RowData> = {
  table: DataTableInstance<TData>;
  pageSizeOptions?: number[];
  /** `load-more` grows the first page instead of moving to the next. */
  variant?: "numbers" | "simple" | "load-more";
};

export const DataTablePagination = <TData extends RowData>({
  table,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  variant = "numbers",
}: DataTablePaginationProps<TData>) => {
  const labels = tableLabels(table);
  const { pageIndex, pageSize } = table.state.pagination;
  // Not the current size: that one has already grown if this remounts.
  const step = table.initialState.pagination.pageSize;
  const rowCount = table.getRowCount();
  const pageCount = table.getPageCount();
  if (rowCount === 0) return null;

  const isPastEnd = pageIndex * pageSize >= rowCount;
  const firstRow = isPastEnd ? 0 : pageIndex * pageSize + 1;
  const lastRow = isPastEnd
    ? 0
    : Math.min((pageIndex + 1) * pageSize, rowCount);

  if (variant === "load-more")
    return (
      <div
        data-slot="data-table-pagination"
        tabIndex={-1}
        className={cn(BAR, "outline-none")}
      >
        <p aria-live="polite" className="text-[0.6875rem] tabular-nums">
          {firstRow}–{lastRow} <span className="opacity-60">{labels.of}</span>{" "}
          {rowCount}
        </p>
        {lastRow < rowCount && (
          <PageButton
            onClick={event => {
              // The last click removes the button, which would drop focus to the body.
              if (lastRow + step >= rowCount)
                event.currentTarget
                  .closest<HTMLElement>("[data-slot=data-table-pagination]")
                  ?.focus();
              table.setPagination({ pageIndex: 0, pageSize: lastRow + step });
            }}
            className="border px-3"
          >
            {labels.loadMore}
          </PageButton>
        )}
      </div>
    );

  return (
    <div data-slot="data-table-pagination" className={BAR}>
      <div className="flex items-center gap-3 text-[0.6875rem]">
        <p aria-live="polite" className="whitespace-nowrap tabular-nums">
          <span className="max-sm:hidden">
            {firstRow}–{lastRow} <span className="opacity-60">{labels.of}</span>{" "}
            {rowCount}
          </span>
          <span className="sm:hidden">
            {pageIndex + 1}/{pageCount}
          </span>
        </p>
        <PageSizeInput
          labels={labels}
          pageSize={pageSize}
          rowCount={rowCount}
          maxSize={table.options.manualPagination ? undefined : rowCount}
          options={pageSizeOptions}
          onChange={size => table.setPageSize(size)}
        />
      </div>
      <nav
        aria-label={labels.pagination}
        className={cn(
          "ml-auto flex items-center gap-0.5",
          // Always its own line on phones, or the buttons would jump as the list grows.
          variant === "numbers" && "max-sm:w-full max-sm:justify-between"
        )}
      >
        <PageButton
          aria-label={labels.previousPage}
          disabled={!table.getCanPreviousPage()}
          onClick={() => table.previousPage()}
        >
          <ChevronLeft aria-hidden className="size-3.5" />
        </PageButton>
        {variant === "simple" ? (
          <span className="px-2 text-xs tabular-nums max-sm:hidden">
            {labels.pageOf(pageIndex + 1, pageCount)}
          </span>
        ) : (
          <div className="flex items-center sm:gap-0.5 sm:px-1">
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
                  aria-label={labels.page(page)}
                  aria-current={page === pageIndex + 1 ? "page" : undefined}
                  onClick={() => table.setPageIndex(page - 1)}
                  className="aria-[current=page]:bg-(--dt-page,var(--primary)) aria-[current=page]:text-(--dt-page-fg,var(--primary-foreground)) max-sm:px-0"
                >
                  {page}
                </PageButton>
              )
            )}
          </div>
        )}
        <PageButton
          aria-label={labels.nextPage}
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
  labels: DataTableLabels;
  pageSize: number;
  rowCount: number;
  /** Offered as "all rows". Left out when a server would have to send them. */
  maxSize?: number;
  options: number[];
  onChange: (size: number) => void;
};

const PageSizeInput = ({
  labels,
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
        {labels.rows}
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
            aria-label={labels.rowsPerPage}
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
