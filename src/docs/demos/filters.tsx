import { DataTable } from "@/components/ui/data-table/data-table";
import { DataTableFilter } from "@/components/ui/data-table/filter";
import { DataTablePagination } from "@/components/ui/data-table/pagination";
import {
  DataTableSearch,
  DataTableToolbar,
} from "@/components/ui/data-table/toolbar";
import {
  useDataTable,
  type DataTableColumnDef,
} from "@/components/ui/data-table/use-data-table";

import { orders, type Order } from "./orders";

const columns: DataTableColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order" },
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "city", header: "City" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "total", header: "Total", meta: { align: "end" } },
];

const Filters = () => {
  const table = useDataTable({
    data: orders,
    columns,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  });

  return (
    <div className="grid gap-3">
      <DataTableToolbar table={table}>
        <DataTableSearch table={table} />
        <DataTableFilter table={table} column="status" />
        <DataTableFilter table={table} column="city" />
      </DataTableToolbar>
      <DataTable table={table} aria-label="Orders" minRows={5}>
        <DataTablePagination table={table} />
      </DataTable>
    </div>
  );
};

export default Filters;
