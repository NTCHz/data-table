import { useState } from "react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/data-table";
import { DataTablePagination } from "@/components/ui/data-table/pagination";
import { selectColumn } from "@/components/ui/data-table/select-column";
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
  selectColumn<Order>(),
  { accessorKey: "id", header: "Order" },
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "city", header: "City" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "total", header: "Total", meta: { align: "end" } },
];

const RowSelection = () => {
  const [message, setMessage] = useState("");
  const table = useDataTable({
    data: orders,
    columns,
    getRowId: order => order.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  });

  return (
    <div className="grid gap-3">
      <DataTableToolbar
        table={table}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setMessage(
                `Exported ${table
                  .getSelectedRowModel()
                  .rows.map(row => row.id)
                  .join(", ")}`
              )
            }
          >
            Export
          </Button>
        }
      >
        <DataTableSearch table={table} placeholder="Search orders" />
      </DataTableToolbar>
      <DataTable table={table} aria-label="Orders">
        <DataTablePagination table={table} />
      </DataTable>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {message}
      </p>
    </div>
  );
};

export default RowSelection;
