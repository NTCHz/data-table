import { DataTable } from "@/components/ui/data-table/data-table";
import { DataTablePagination } from "@/components/ui/data-table/pagination";
import {
  useDataTable,
  type DataTableColumnDef,
} from "@/components/ui/data-table/use-data-table";

import { orders, type Order } from "./orders";

const columns: DataTableColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order", size: 220 },
  { accessorKey: "customer", header: "Customer", size: 220 },
  { accessorKey: "city", header: "City", size: 220 },
  { accessorKey: "status", header: "Status", size: 220 },
  { accessorKey: "total", header: "Total", size: 220, meta: { align: "end" } },
];

const ColumnPinning = () => {
  const table = useDataTable({
    data: orders,
    columns,
    initialState: {
      pagination: { pageIndex: 0, pageSize: 5 },
      columnPinning: { start: ["id"], end: ["total"] },
    },
  });

  return (
    <DataTable table={table}>
      <DataTablePagination table={table} />
    </DataTable>
  );
};

export default ColumnPinning;
