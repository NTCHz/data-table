import { DataTable } from "@/components/ui/data-table";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { useDataTable, type DataTableColumnDef } from "@/hooks/use-data-table";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { useEffect, useState } from "react";

import { orders, type Order } from "./orders";

const columns: DataTableColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order" },
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "city", header: "City" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "total", header: "Total" },
];

// Stands in for your API: sorts and cuts one page, then answers after a delay.
const fetchOrders = async (sorting: SortingState, page: PaginationState) => {
  await new Promise(resolve => setTimeout(resolve, 400));
  const [sort] = sorting;
  const key = sort?.id as keyof Order | undefined;
  const sorted = key
    ? [...orders].sort((a, b) => {
        const order = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
        return sort.desc ? -order : order;
      })
    : orders;
  const start = page.pageIndex * page.pageSize;
  return {
    rows: sorted.slice(start, start + page.pageSize),
    rowCount: orders.length,
  };
};

const ServerSide = () => {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  });
  const [result, setResult] = useState<{ rows: Order[]; rowCount: number }>({
    rows: [],
    rowCount: 0,
  });

  useEffect(() => {
    let isStale = false;
    fetchOrders(sorting, pagination).then(next => {
      if (!isStale) setResult(next);
    });
    return () => {
      isStale = true;
    };
  }, [sorting, pagination]);

  const table = useDataTable({
    data: result.rows,
    columns,
    rowCount: result.rowCount,
    getRowId: order => order.id,
    manualSorting: true,
    manualPagination: true,
    enableMultiSort: false,
    state: { sorting, pagination },
    onSortingChange: updater => {
      setSorting(updater);
      setPagination(page => ({ ...page, pageIndex: 0 }));
    },
    onPaginationChange: setPagination,
  });

  return (
    <DataTable
      table={table}
      minRows={pagination.pageSize}
      empty={<p className="p-10 text-center text-sm">Loading…</p>}
    >
      <DataTablePagination table={table} />
    </DataTable>
  );
};

export default ServerSide;
