import { useState } from "react";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/data-table";
import { DataTablePagination } from "@/components/ui/data-table/pagination";
import {
  useDataTable,
  type DataTableColumnDef,
} from "@/components/ui/data-table/use-data-table";

import { orders, type Order } from "./orders";

const STATES = ["first load", "refresh", "error", "loaded"] as const;

const noOrders: Order[] = [];

const columns: DataTableColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order" },
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "city", header: "City" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "total", header: "Total", meta: { align: "end" } },
];

const LoadingAndErrors = () => {
  const [state, setState] = useState<(typeof STATES)[number]>("first load");
  const table = useDataTable({
    data: state === "first load" || state === "error" ? noOrders : orders,
    columns,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  });

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        {STATES.map(name => (
          <Button
            key={name}
            size="sm"
            variant={name === state ? "default" : "outline"}
            aria-pressed={name === state}
            onClick={() => setState(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      <DataTable
        table={table}
        aria-label="Orders"
        isLoading={state === "first load" || state === "refresh"}
        error={
          state === "error" && (
            <>
              Orders could not be loaded.
              <Button
                variant="outline"
                size="sm"
                onClick={() => setState("loaded")}
              >
                Try again
              </Button>
            </>
          )
        }
      >
        <DataTablePagination table={table} />
      </DataTable>
    </div>
  );
};

export default LoadingAndErrors;
