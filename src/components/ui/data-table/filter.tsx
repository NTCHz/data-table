"use no memo";
// Column objects keep their identity while their getters change, so React
// Compiler would cache stale filter values and counts.

import { buttonVariants } from "@/components/ui/button";
import { columnLabel } from "@/components/ui/data-table/columns";
import { tableLabels } from "@/components/ui/data-table/labels";
import {
  filterKey,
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
import { cn } from "@/lib/utils";
import type { RowData } from "@tanstack/react-table";
import { ListFilter } from "lucide-react";

// More names than this would push the rest of the toolbar away.
const MAX_NAMES = 2;

export type DataTableFilterOption = {
  value: unknown;
  /** Defaults to the value itself. */
  label?: string;
  /** Number of matching rows. Counted for you unless a server filters. */
  count?: number;
};

const textOf = ({ value, label }: DataTableFilterOption) =>
  label ?? String(filterKey(value) ?? "—");

const countByKey = (values: Map<unknown, number>) => {
  const counts = new Map<unknown, number>();
  values.forEach((count, value) => {
    const key = filterKey(value);
    counts.set(key, (counts.get(key) ?? 0) + count);
  });
  return counts;
};

type DataTableFilterProps<TData extends RowData> = {
  table: DataTableInstance<TData>;
  /** Id of the column to filter. */
  column: string;
  /** Defaults to the column's header. */
  title?: string;
  /**
   * The choices, in this order. Defaults to every value in the column. Needed
   * with `manualFiltering`, where only one page of values is known.
   */
  options?: DataTableFilterOption[];
  className?: string;
};

/** Keeps the rows whose value is one of those ticked. */
export const DataTableFilter = <TData extends RowData>({
  table,
  column: columnId,
  title,
  options,
  className,
}: DataTableFilterProps<TData>) => {
  const column = table.getColumn(columnId);
  if (!column) return null;
  const labels = tableLabels(table);
  const name = title ?? columnLabel(column);
  const filter = column.getFilterValue();
  const selected: unknown[] = Array.isArray(filter)
    ? filter.map(filterKey)
    : [];
  const counts = table.options.manualFiltering
    ? undefined
    : countByKey(column.getFacetedUniqueValues());

  // Ticked values stay listed even when another filter hides all their rows.
  const choices: DataTableFilterOption[] =
    options ??
    [...new Set([...(counts?.keys() ?? []), ...selected])]
      .map(value => ({ value }))
      .sort((a, b) =>
        textOf(a).localeCompare(textOf(b), undefined, { numeric: true })
      );
  const names = choices
    .filter(({ value }) => selected.includes(filterKey(value)))
    .map(textOf);

  const setSelected = (values: unknown[]) => {
    column.setFilterValue(values.length > 0 ? values : undefined);
    // TanStack leaves the page alone when a server pages.
    table.setPageIndex(0);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "max-w-full",
          selected.length === 0 && "border-dashed",
          className
        )}
      >
        <ListFilter aria-hidden />
        {name}
        {selected.length > 0 && (
          <span className="truncate border-l pl-2 font-normal text-muted-foreground">
            {names.length > 0 && names.length <= MAX_NAMES
              ? names.join(", ")
              : labels.selected(selected.length)}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto max-w-72 min-w-44">
        {choices.map((option, index) => {
          const key = filterKey(option.value);
          const count = option.count ?? (counts && (counts.get(key) ?? 0));
          const isSelected = selected.includes(key);
          return (
            <DropdownMenuCheckboxItem
              key={`${index}-${textOf(option)}`}
              checked={isSelected}
              // Radix closes the menu otherwise. Base UI leaves it open.
              onSelect={event => event.preventDefault()}
              onCheckedChange={() =>
                setSelected(
                  isSelected
                    ? selected.filter(value => value !== key)
                    : [...selected, key]
                )
              }
            >
              <span className="truncate">{textOf(option)}</span>
              {count !== undefined && (
                <span className="ml-auto pl-4 text-xs text-muted-foreground tabular-nums">
                  {count}
                </span>
              )}
            </DropdownMenuCheckboxItem>
          );
        })}
        {selected.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setSelected([])}>
              {labels.clearFilter}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
