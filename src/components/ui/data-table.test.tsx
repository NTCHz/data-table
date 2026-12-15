import {
  DataTable,
  DataTableColumnToggle,
  DataTablePagination,
} from "@/components/ui/data-table";
import {
  useDataTable,
  type DataTableColumnDef,
  type DataTableOptions,
} from "@/hooks/use-data-table";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

type Person = { name: string; age: number; city: string };

const columns: DataTableColumnDef<Person>[] = [
  { accessorKey: "name", header: "Name", size: 100 },
  { accessorKey: "age", header: "Age", size: 80 },
  { accessorKey: "city", header: "City", size: 120, enableSorting: false },
];

const people: Person[] = [
  { name: "Bee", age: 30, city: "Phuket" },
  { name: "Ann", age: 40, city: "Bangkok" },
  { name: "Cat", age: 20, city: "Trang" },
];

const Harness = (options: Partial<DataTableOptions<Person>>) => {
  const table = useDataTable({ data: people, columns, ...options });
  return (
    <>
      <DataTableColumnToggle table={table} />
      <DataTable table={table} />
      <DataTablePagination table={table} pageSizeOptions={[2, 10]} />
    </>
  );
};

const header = (name: RegExp) => screen.getByRole("columnheader", { name });
const firstColumn = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map(row => within(row).getAllByRole("cell")[0].textContent);

it("sorts from the keyboard and reports aria-sort", async () => {
  const user = userEvent.setup();
  render(<Harness />);
  within(header(/Name/)).getByRole("button", { name: "Name" }).focus();
  await user.keyboard("{Enter}");
  expect(firstColumn()).toEqual(["Ann", "Bee", "Cat"]);
  expect(header(/Name/)).toHaveAttribute("aria-sort", "ascending");
  expect(
    within(header(/City/)).queryByRole("button", { name: "City" })
  ).toBeNull();
});

it("leaves row order alone when sorting is manual", async () => {
  const onSortingChange = vi.fn();
  render(<Harness manualSorting onSortingChange={onSortingChange} />);
  await userEvent.click(
    within(header(/Name/)).getByRole("button", { name: "Name" })
  );
  expect(onSortingChange).toHaveBeenCalledOnce();
  expect(firstColumn()).toEqual(["Bee", "Ann", "Cat"]);
});

it("moves between pages and changes page size", async () => {
  const user = userEvent.setup();
  render(
    <Harness initialState={{ pagination: { pageIndex: 0, pageSize: 2 } }} />
  );
  expect(screen.getByText("1–2 of 3")).toBeVisible();
  expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Next page" }));
  expect(firstColumn()).toEqual(["Cat"]);
  expect(screen.getByText("3–3 of 3")).toBeVisible();
  await user.selectOptions(screen.getByLabelText("Rows per page"), "10");
  expect(firstColumn()).toHaveLength(3);
});

it("counts server rows from rowCount", () => {
  render(<Harness manualPagination rowCount={95} />);
  expect(screen.getByText("1–10 of 95")).toBeVisible();
  expect(screen.getByRole("button", { name: "Next page" })).toBeEnabled();
});

it("shows no range when the server has fewer rows than the current page", () => {
  render(
    <Harness
      data={[]}
      manualPagination
      rowCount={20}
      state={{ pagination: { pageIndex: 2, pageSize: 10 } }}
    />
  );
  expect(screen.getByText("0–0 of 20")).toBeVisible();
});

it("hides a column from the menu", async () => {
  const user = userEvent.setup();
  render(<Harness />);
  await user.click(screen.getByRole("button", { name: "Columns" }));
  await user.click(
    await screen.findByRole("menuitemcheckbox", { name: "Age" })
  );
  expect(screen.queryByText("30")).toBeNull();
});

it("pins columns with stacked offsets and unpins them", async () => {
  const user = userEvent.setup();
  render(<Harness />);
  await user.click(screen.getByRole("button", { name: "Pin Age" }));
  await user.click(screen.getByRole("button", { name: "Pin City" }));
  expect(firstColumn()).toEqual(["30", "40", "20"]);
  expect(header(/Age/).style.insetInlineStart).toBe("0px");
  expect(header(/City/).style.insetInlineStart).toBe("80px");
  await user.click(screen.getByRole("button", { name: "Unpin Age" }));
  expect(header(/City/).style.insetInlineStart).toBe("0px");
});

it("resizes by drag, keyboard and double-click reset", () => {
  render(<Harness />);
  const handle = screen.getByRole("separator", { name: "Resize Name" });
  const width = () => Number(handle.getAttribute("aria-valuenow"));
  fireEvent.mouseDown(handle, { clientX: 100 });
  fireEvent.mouseMove(document, { clientX: 150 });
  fireEvent.mouseUp(document, { clientX: 150 });
  expect(width()).toBe(150);
  fireEvent.keyDown(handle, { key: "ArrowLeft" });
  expect(width()).toBe(140);
  fireEvent.doubleClick(handle);
  expect(width()).toBe(100);
});

it("shows the empty state", () => {
  render(<Harness data={[]} />);
  expect(screen.getByText("No results")).toBeVisible();
  expect(screen.getByText("0–0 of 0")).toBeVisible();
});
