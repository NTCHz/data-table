import { DataTable, DataTablePagination } from "@/components/ui/data-table";
import { useDataTable, type DataTableColumnDef } from "@/hooks/use-data-table";

import { orders, type Order } from "./orders";

const columns: DataTableColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order" },
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "city", header: "City" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "total", header: "Total" },
];

const Pagination = () => {
  const table = useDataTable({
    data: orders,
    columns,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  });

  return (
    <div className="grid gap-3">
      <DataTable table={table} />
      <DataTablePagination table={table} pageSizeOptions={[5, 10, 25]} />
    </div>
  );
};

export default Pagination;
