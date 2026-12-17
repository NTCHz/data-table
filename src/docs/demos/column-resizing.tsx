import { DataTable } from "@/components/ui/data-table/data-table";
import { DataTablePagination } from "@/components/ui/data-table/pagination";
import {
  useDataTable,
  type DataTableColumnDef,
} from "@/components/ui/data-table/use-data-table";

import { orders, type Order } from "./orders";

const columns: DataTableColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order", size: 120 },
  { accessorKey: "customer", header: "Customer", size: 200, minSize: 120 },
  { accessorKey: "city", header: "City" },
  { accessorKey: "status", header: "Status", enableResizing: false },
  { accessorKey: "total", header: "Total", meta: { align: "end" } },
];

const ColumnResizing = () => {
  const table = useDataTable({
    data: orders,
    columns,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  });

  return (
    <DataTable table={table}>
      <DataTablePagination table={table} />
    </DataTable>
  );
};

export default ColumnResizing;
