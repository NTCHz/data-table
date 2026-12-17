import { DataTable } from "@/components/ui/data-table/data-table";
import {
  useDataTable,
  type DataTableColumnDef,
} from "@/components/ui/data-table/use-data-table";

import type { Order } from "./orders";

const columns: DataTableColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order" },
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "city", header: "City" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "total", header: "Total", meta: { align: "end" } },
];

const noOrders: Order[] = [];

const EmptyState = () => {
  const table = useDataTable({ data: noOrders, columns });

  return (
    <DataTable
      table={table}
      empty={
        <p className="p-10 text-center text-sm text-muted-foreground">
          No orders yet. New orders show up here.
        </p>
      }
    />
  );
};

export default EmptyState;
