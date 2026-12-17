import { DataTable } from "@/components/ui/data-table/data-table";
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

const StickyHeader = () => {
  const table = useDataTable({
    data: orders,
    columns,
    initialState: { pagination: { pageIndex: 0, pageSize: 50 } },
  });

  return (
    <DataTable table={table} className="max-h-80">
      <DataTablePagination table={table} />
    </DataTable>
  );
};

export default StickyHeader;
