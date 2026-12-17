import { useState, type ComponentProps } from "react";

import { DataTable } from "@/components/ui/data-table/data-table";
import { DataTablePagination } from "@/components/ui/data-table/pagination";
import {
  useDataTable,
  type DataTableColumnDef,
} from "@/components/ui/data-table/use-data-table";

import { orders, type Order } from "./orders";

type TableProps = ComponentProps<typeof DataTable>;
type PaginationProps = ComponentProps<typeof DataTablePagination>;

const VARIANTS = ["grid", "lines", "striped", "minimal", "cards"] as const;
const APPEARANCES = ["default", "soft", "solid", "contrast", "glass"] as const;
const DENSITIES = ["compact", "default", "comfortable"] as const;
const PAGINATIONS = ["numbers", "simple", "load-more"] as const;

const columns: DataTableColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order" },
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "city", header: "City" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "total", header: "Total", meta: { align: "end" } },
];

type PickerProps<T extends string> = {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
};

const Picker = <T extends string>({
  label,
  options,
  value,
  onChange,
}: PickerProps<T>) => (
  <fieldset className="flex flex-wrap items-center gap-1 text-sm">
    <legend className="float-left w-28 text-muted-foreground">{label}</legend>
    {options.map(option => (
      <label
        key={option}
        className="cursor-pointer rounded-md px-2.5 py-1 hover:bg-muted has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring"
      >
        <input
          type="radio"
          name={label}
          className="sr-only"
          checked={option === value}
          onChange={() => onChange(option)}
        />
        {option}
      </label>
    ))}
  </fieldset>
);

const Styles = () => {
  const [variant, setVariant] =
    useState<NonNullable<TableProps["variant"]>>("grid");
  const [appearance, setAppearance] =
    useState<NonNullable<TableProps["appearance"]>>("default");
  const [density, setDensity] =
    useState<NonNullable<TableProps["density"]>>("default");
  const [pagination, setPagination] =
    useState<NonNullable<PaginationProps["variant"]>>("numbers");
  const table = useDataTable({
    data: orders,
    columns,
    initialState: {
      pagination: { pageIndex: 0, pageSize: 5 },
      sorting: [{ id: "total", desc: true }],
      columnPinning: { start: ["id"], end: [] },
    },
  });

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Picker
          label="variant"
          options={VARIANTS}
          value={variant}
          onChange={setVariant}
        />
        <Picker
          label="appearance"
          options={APPEARANCES}
          value={appearance}
          onChange={setAppearance}
        />
        <Picker
          label="density"
          options={DENSITIES}
          value={density}
          onChange={setDensity}
        />
        <Picker
          label="pagination"
          options={PAGINATIONS}
          value={pagination}
          onChange={setPagination}
        />
      </div>
      <div
        className={
          appearance === "glass"
            ? "min-w-0 rounded-xl bg-linear-to-br from-sky-400 via-violet-400 to-rose-400 p-6 dark:from-sky-700 dark:via-violet-700 dark:to-rose-700"
            : "min-w-0"
        }
      >
        <DataTable
          table={table}
          variant={variant}
          appearance={appearance}
          density={density}
          onRowClick={() => {}}
        >
          <DataTablePagination table={table} variant={pagination} />
        </DataTable>
      </div>
    </div>
  );
};

export default Styles;
