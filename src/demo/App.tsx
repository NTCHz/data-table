import { Button } from "@/components/ui/button";
import {
  DataTable,
  DataTableColumnToggle,
  DataTablePagination,
} from "@/components/ui/data-table";
import { useDataTable, type DataTableColumnDef } from "@/hooks/use-data-table";

type Order = {
  id: string;
  customer: string;
  city: string;
  status: string;
  total: number;
  note: string;
};

const CITIES = ["Chiang Mai", "Bangkok", "Phuket", "Khon Kaen"];
const STATUSES = ["Paid", "Pending", "Refunded"];

const orders: Order[] = Array.from({ length: 57 }, (_, i) => ({
  id: `ORD-${String(i + 1).padStart(3, "0")}`,
  customer: `Customer ${(i * 7) % 57}`,
  city: CITIES[i % CITIES.length],
  status: STATUSES[i % STATUSES.length],
  total: (i * 137) % 1000,
  note: "Leave at the front desk and call on arrival",
}));

const columns: DataTableColumnDef<Order>[] = [
  { accessorKey: "id", header: "Order", size: 130, enableHiding: false },
  { accessorKey: "customer", header: "Customer", size: 200 },
  { accessorKey: "city", header: "City", size: 180 },
  { accessorKey: "status", header: "Status", size: 160 },
  {
    accessorKey: "total",
    header: "Total",
    size: 140,
    cell: ({ row }) => `฿${row.original.total.toLocaleString()}`,
  },
  { accessorKey: "note", header: "Note", size: 360, enableSorting: false },
];

const noOrders: Order[] = [];

const App = () => {
  const table = useDataTable({
    data: orders,
    columns,
    getRowId: order => order.id,
    initialState: { columnPinning: { start: ["id"], end: [] } },
  });
  const emptyTable = useDataTable({ data: noOrders, columns });

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">data-table</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => document.documentElement.classList.toggle("dark")}
          >
            Toggle theme
          </Button>
          <DataTableColumnToggle table={table} />
        </div>
      </div>
      <DataTable table={table} className="max-h-80" />
      <DataTablePagination table={table} />
      <h2 className="mt-6 font-medium">Empty</h2>
      <DataTable table={emptyTable} />
    </main>
  );
};

export default App;
