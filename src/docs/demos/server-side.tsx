import { DataTable } from "@/components/ui/data-table/data-table";
import { DataTablePagination } from "@/components/ui/data-table/pagination";
import {
  useDataTable,
  type DataTableColumnDef,
} from "@/components/ui/data-table/use-data-table";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { useEffect, useState } from "react";

import { orders, type Order } from "./orders";

const columns: DataTableColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order" },
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "city", header: "City" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "total", header: "Total", meta: { align: "end" } },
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
  const [isLoading, setIsLoading] = useState(true);
  const [result, setResult] = useState<{ rows: Order[]; rowCount: number }>({
    rows: [],
    rowCount: 0,
  });

  useEffect(() => {
    let isStale = false;
    fetchOrders(sorting, pagination).then(next => {
      if (isStale) return;
      setResult(next);
      setIsLoading(false);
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
      setIsLoading(true);
      setSorting(updater);
      setPagination(page => ({ ...page, pageIndex: 0 }));
    },
    onPaginationChange: updater => {
      setIsLoading(true);
      setPagination(updater);
    },
  });

  return (
    <DataTable
      table={table}
      minRows={pagination.pageSize}
      isLoading={isLoading}
    >
      <DataTablePagination table={table} />
    </DataTable>
  );
};

export default ServerSide;
