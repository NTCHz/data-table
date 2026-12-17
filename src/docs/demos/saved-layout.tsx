import {
  DataTable,
  DataTableColumnToggle,
} from "@/components/ui/data-table/data-table";
import { DataTablePagination } from "@/components/ui/data-table/pagination";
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

const SavedLayout = () => {
  const table = useDataTable({
    data: orders,
    columns,
    storageKey: "data-table-docs:orders",
    initialState: {
      pagination: { pageIndex: 0, pageSize: 5 },
    },
  });

  return (
    <div className="grid gap-3">
      <div className="flex justify-end">
        <DataTableColumnToggle table={table} />
      </div>
      <DataTable table={table}>
        <DataTablePagination table={table} />
      </DataTable>
    </div>
  );
};

export default SavedLayout;
