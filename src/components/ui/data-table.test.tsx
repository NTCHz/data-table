import { DataTable, DataTableColumnToggle } from "@/components/ui/data-table";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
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
      <DataTable table={table} minRows={2} onRowClick={onOpen}>
        <DataTablePagination table={table} pageSizeOptions={[2]} />
      </DataTable>
    </>
  );
};

const onOpen = vi.fn();

const header = (name: RegExp) => screen.getByRole("columnheader", { name });
const firstColumn = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map(row => within(row).getAllByRole("cell")[0].textContent);
const headers = () =>
  screen.getAllByRole("columnheader").map(cell => cell.textContent);
const rowRange = (text: string) =>
  screen.getByText(
    (_, node) => node?.tagName === "SPAN" && node.textContent === text
  );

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
  expect(rowRange("1–2 of 3")).toBeVisible();
  expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
  await user.click(screen.getByRole("button", { name: "Next page" }));
  expect(firstColumn()).toEqual(["Cat"]);
  expect(rowRange("3–3 of 3")).toBeVisible();
  const rows = screen.getByRole("combobox", { name: "Rows" });
  await user.click(rows);
  await user.click(screen.getByRole("option", { name: "3" }));
  expect(firstColumn()).toHaveLength(3);
  await user.click(rows);
  await user.keyboard("1{Enter}");
  expect(rowRange("1–1 of 3")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Page 3" }));
  expect(firstColumn()[0]).toBe("Cat");
});

it("counts server rows from rowCount", () => {
  render(<Harness manualPagination rowCount={95} />);
  expect(rowRange("1–10 of 95")).toBeVisible();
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
  expect(rowRange("0–0 of 20")).toBeVisible();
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

it("freezes pinned columns in place with stacked offsets", async () => {
  const user = userEvent.setup();
  render(<Harness />);
  await user.click(screen.getByRole("button", { name: "Pin Age" }));
  await user.click(screen.getByRole("button", { name: "Pin City" }));
  expect(headers()).toEqual(["Name", "Age", "City"]);
  expect(firstColumn()).toEqual(["Bee", "Ann", "Cat"]);
  expect(header(/Age/).style.insetInlineStart).toBe("0px");
  expect(header(/City/).style.insetInlineStart).toBe("80px");
  await user.click(screen.getByRole("button", { name: "Unpin Age" }));
  expect(header(/City/).style.insetInlineStart).toBe("0px");
});

it("reorders columns from the keyboard, except pinned ones", async () => {
  const user = userEvent.setup();
  render(<Harness />);
  within(header(/Name/)).getByRole("button", { name: "Name" }).focus();
  await user.keyboard("{Alt>}{ArrowRight}{/Alt}");
  expect(headers()).toEqual(["Age", "Name", "City"]);
  expect(firstColumn()).toEqual(["30", "40", "20"]);
  await user.click(screen.getByRole("button", { name: "Pin Name" }));
  within(header(/Name/)).getByRole("button", { name: "Name" }).focus();
  await user.keyboard("{Alt>}{ArrowRight}{/Alt}");
  expect(headers()).toEqual(["Age", "Name", "City"]);
});

it("opens a row by click or Enter, but not from its controls", async () => {
  const user = userEvent.setup();
  const withButton: DataTableColumnDef<Person>[] = [
    ...columns,
    {
      id: "menu",
      cell: () => (
        <>
          <button>Edit</button>
          <span role="checkbox" aria-checked="false" tabIndex={0} />
        </>
      ),
    },
  ];
  render(<Harness columns={withButton} />);
  onOpen.mockClear();
  await user.click(screen.getAllByRole("button", { name: "Edit" })[0]);
  await user.click(screen.getAllByRole("checkbox")[0]);
  expect(onOpen).not.toHaveBeenCalled();
  await user.click(screen.getByText("Bee"));
  screen.getByText("Ann").closest("tr")?.focus();
  await user.keyboard("{Enter}");
  expect(onOpen.mock.calls).toEqual([[people[0]], [people[1]]]);
});

it("resizes by drag, keyboard and double-click to fit", () => {
  render(<Harness />);
  const handle = screen.getByRole("separator", { name: "Resize Name" });
  const width = () => Number(handle.getAttribute("aria-valuenow"));
  fireEvent.mouseDown(handle, { clientX: 100 });
  fireEvent.mouseMove(document, { clientX: 150 });
  fireEvent.mouseUp(document, { clientX: 150 });
  expect(width()).toBe(150);
  fireEvent.keyDown(handle, { key: "ArrowLeft" });
  expect(width()).toBe(140);
  // jsdom measures everything as 0, so the fit lands on the minimum size
  fireEvent.doubleClick(handle);
  expect(width()).toBe(60);
});

it("shows the empty state", () => {
  render(<Harness data={[]} />);
  expect(screen.getByText("No data available")).toBeVisible();
  expect(screen.queryByRole("navigation", { name: "Pagination" })).toBeNull();
});

it("moves a column past a pinned one without displacing it", async () => {
  const user = userEvent.setup();
  render(
    <Harness initialState={{ columnPinning: { start: ["age"], end: [] } }} />
  );
  within(header(/Name/)).getByRole("button", { name: "Name" }).focus();
  await user.keyboard("{Alt>}{ArrowRight}{/Alt}");
  expect(headers()).toEqual(["City", "Age", "Name"]);
});

it("does not offer every row as a page size when a server pages", async () => {
  render(<Harness manualPagination rowCount={1000} />);
  await userEvent.click(screen.getByRole("combobox", { name: "Rows" }));
  expect(screen.getAllByRole("option").map(o => o.textContent)).toEqual([
    "2",
    "10",
  ]);
});

it("page-size input wraps upwards, starts over after a commit and commits on blur", async () => {
  const user = userEvent.setup();
  render(<Harness />);
  const rows = screen.getByRole("combobox", { name: "Rows" });
  await user.click(rows);
  await user.keyboard("{ArrowUp}");
  expect(rows).toHaveAttribute(
    "aria-activedescendant",
    screen.getByRole("option", { name: "10" }).id
  );
  await user.keyboard("{Escape}1");
  expect(rows).toHaveValue("1");
  await user.tab();
  expect(firstColumn()).toHaveLength(1);
  await user.click(rows);
  await user.keyboard("3{Escape}");
  expect(firstColumn()).toHaveLength(1);
});
