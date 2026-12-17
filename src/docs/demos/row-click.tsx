import { useState } from "react";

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

const RowClick = () => {
  const [selected, setSelected] = useState<Order | null>(null);
  const table = useDataTable({
    data: orders,
    columns,
    initialState: {
      pagination: { pageIndex: 0, pageSize: 5 },
    },
  });

  return (
    <div className="grid gap-3">
      <DataTable table={table} onRowClick={setSelected}>
        <DataTablePagination table={table} />
      </DataTable>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {selected ? `Opened ${selected.id}` : "Click a row to open it."}
      </p>
    </div>
  );
};

export default RowClick;
