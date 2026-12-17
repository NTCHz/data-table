import {
  DataTable,
  DataTableColumnToggle,
} from "@/components/ui/data-table/data-table";
import type { DataTableLabels } from "@/components/ui/data-table/labels";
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

const thai: DataTableLabels = {
  loading: "กำลังโหลด",
  empty: "ยังไม่มีข้อมูล",
  emptyHint: "เมื่อมีข้อมูลจะแสดงที่นี่",
  noMatches: "ไม่พบรายการ",
  noMatchesHint: query => `ไม่มีรายการที่ตรงกับ “${query}”`,
  noMatchesFilterHint: "ไม่มีแถวที่ตรงกับตัวกรอง",
  emptyPage: "หน้านี้ไม่มีข้อมูล",
  firstPage: "ไปหน้าแรก",
  search: "ค้นหา",
  clearSearch: "ล้างคำค้นหา",
  clearFilter: "ล้างตัวกรองนี้",
  clearFilters: "ล้างตัวกรองทั้งหมด",
  selected: count => `เลือกแล้ว ${count} รายการ`,
  clearSelection: "ยกเลิกการเลือก",
  selectPage: "เลือกทุกแถวในหน้านี้",
  selectRow: id => `เลือกแถว ${id}`,
  columns: "คอลัมน์",
  resetColumns: "คืนค่าคอลัมน์",
  columnMenu: column => `ตัวเลือกคอลัมน์ ${column}`,
  moveLeft: "ย้ายไปซ้าย",
  moveRight: "ย้ายไปขวา",
  narrower: "แคบลง",
  wider: "กว้างขึ้น",
  fitWidth: "พอดีกับเนื้อหา",
  pin: "ปักหมุด",
  unpin: "เลิกปักหมุด",
  resize: column => `ปรับความกว้าง ${column}`,
  resizeHint: "ลากเพื่อปรับความกว้าง ดับเบิลคลิกให้พอดี",
  rows: "แถว",
  rowsPerPage: "จำนวนแถวต่อหน้า",
  of: "จาก",
  pagination: "เปลี่ยนหน้า",
  page: page => `หน้า ${page}`,
  pageOf: (page, count) => `หน้า ${page} จาก ${count}`,
  previousPage: "หน้าก่อนหน้า",
  nextPage: "หน้าถัดไป",
  loadMore: "โหลดเพิ่ม",
};

const columns: DataTableColumnDef<Order>[] = [
  selectColumn<Order>(),
  { accessorKey: "id", header: "เลขที่" },
  { accessorKey: "customer", header: "ลูกค้า" },
  { accessorKey: "city", header: "จังหวัด" },
  { accessorKey: "total", header: "ยอดรวม", meta: { align: "end" } },
];

const Translation = () => {
  const table = useDataTable({
    data: orders,
    columns,
    getRowId: order => order.id,
    meta: { labels: thai },
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  });

  return (
    <div lang="th" className="grid gap-3">
      <DataTableToolbar table={table} actions={<span />}>
        <DataTableSearch table={table} />
        <div className="ml-auto">
          <DataTableColumnToggle table={table} />
        </div>
      </DataTableToolbar>
      <DataTable table={table} aria-label="รายการสั่งซื้อ">
        <DataTablePagination table={table} />
      </DataTable>
    </div>
  );
};

export default Translation;
