import {
  DataTable,
  DataTableColumnToggle,
} from "@/components/ui/data-table/data-table";
import {
  DataTableFilter,
  type DataTableFilterOption,
} from "@/components/ui/data-table/filter";
import {
  tableLabels,
  type DataTableLabels,
} from "@/components/ui/data-table/labels";
import { DataTablePagination } from "@/components/ui/data-table/pagination";
import { selectColumn } from "@/components/ui/data-table/select-column";
import {
  DataTableSearch,
  DataTableToolbar,
} from "@/components/ui/data-table/toolbar";
import {
  useDataTable,
  type DataTableColumnDef,
  type DataTableOptions,
} from "@/components/ui/data-table/use-data-table";
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode } from "react";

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

const openMenu = async (column: string) => {
  const name = `${column} column options`;
  await userEvent.click(screen.getByRole("button", { name }));
  return screen.findByRole("menu");
};
const choose = async (column: string, item: string) => {
  const menu = await openMenu(column);
  await userEvent.click(within(menu).getByRole("menuitem", { name: item }));
};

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
  render(<Harness />);
  await choose("Age", "Pin");
  await choose("City", "Pin");
  expect(headers()).toEqual(["Name", "Age", "City"]);
  expect(firstColumn()).toEqual(["Bee", "Ann", "Cat"]);
  expect(header(/Age/).style.insetInlineStart).toBe("0px");
  expect(header(/City/).style.insetInlineStart).toBe("80px");
  await choose("Age", "Unpin");
  expect(header(/City/).style.insetInlineStart).toBe("0px");
});

it("reorders columns from the keyboard, except pinned ones", async () => {
  const user = userEvent.setup();
  render(<Harness />);
  within(header(/Name/)).getByRole("button", { name: "Name" }).focus();
  await user.keyboard("{Alt>}{ArrowRight}{/Alt}");
  expect(headers()).toEqual(["Age", "Name", "City"]);
  expect(firstColumn()).toEqual(["30", "40", "20"]);
  await choose("Name", "Pin");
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

it("load-more adds the initial size each time, even after a remount", async () => {
  const user = userEvent.setup();
  const many = Array.from({ length: 5 }, (_, age) => ({ ...people[0], age }));
  const LoadMore = () => {
    const table = useDataTable({
      data: many,
      columns,
      initialState: { pagination: { pageIndex: 1, pageSize: 1 } },
    });
    return (
      <DataTable table={table}>
        <DataTablePagination
          key={table.state.pagination.pageSize}
          table={table}
          variant="load-more"
        />
      </DataTable>
    );
  };
  render(<LoadMore />);
  const counts = [firstColumn().length];
  while (screen.queryByRole("button", { name: "Load more" })) {
    await user.click(screen.getByRole("button", { name: "Load more" }));
    counts.push(firstColumn().length);
  }
  expect(counts).toEqual([1, 3, 4, 5]);
});

it("load-more keeps focus when its button goes away", async () => {
  const user = userEvent.setup();
  const LoadMore = () => {
    const table = useDataTable({
      data: people,
      columns,
      initialState: { pagination: { pageIndex: 0, pageSize: 2 } },
    });
    return <DataTablePagination table={table} variant="load-more" />;
  };
  render(<LoadMore />);
  await user.click(screen.getByRole("button", { name: "Load more" }));
  expect(screen.queryByRole("button")).toBeNull();
  expect(document.activeElement).toHaveAttribute(
    "data-slot",
    "data-table-pagination"
  );
});

const selectable: DataTableColumnDef<Person>[] = [
  selectColumn<Person>(),
  ...columns,
];

const WithToolbar = (options: Partial<DataTableOptions<Person>>) => {
  const table = useDataTable({
    data: people,
    columns: selectable,
    getRowId: person => person.name,
    initialState: { pagination: { pageIndex: 0, pageSize: 2 } },
    ...options,
  });
  return (
    <>
      <DataTableToolbar
        table={table}
        actions={<output>{table.getSelectedRowIds().join()}</output>}
      >
        <DataTableSearch table={table} />
      </DataTableToolbar>
      <DataTable table={table} onRowClick={onOpen}>
        <DataTablePagination table={table} />
      </DataTable>
    </>
  );
};

it("selects the page, keeps it across pages and clears without losing focus", async () => {
  const user = userEvent.setup();
  render(<WithToolbar />);
  onOpen.mockClear();
  const all = () =>
    screen.getByRole("checkbox", { name: /Select all/ }) as HTMLInputElement;
  await user.click(screen.getByRole("checkbox", { name: "Select row Bee" }));
  expect(all().indeterminate).toBe(true);
  await user.click(all());
  expect(all()).toBeChecked();
  expect(onOpen).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Next page" }));
  expect(all()).not.toBeChecked();
  expect(screen.getByText("2 selected")).toBeVisible();
  expect(screen.getByText("Bee,Ann")).toBeVisible();
  expect(screen.queryByRole("searchbox")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Clear selection" }));
  expect(screen.getByRole("searchbox")).toBeVisible();
  expect(document.activeElement).not.toBe(document.body);
});

it("selects a range with Shift", async () => {
  const user = userEvent.setup();
  render(<WithToolbar initialState={{}} />);
  await user.click(screen.getByRole("checkbox", { name: "Select row Bee" }));
  await user.keyboard("{Shift>}");
  await user.click(screen.getByRole("checkbox", { name: "Select row Cat" }));
  await user.keyboard("{/Shift}");
  expect(screen.getByText("3 selected")).toBeVisible();
});

it("searches, and tells no matches from no data", async () => {
  const user = userEvent.setup();
  render(<WithToolbar />);
  await user.type(screen.getByRole("searchbox"), "trang");
  expect(screen.getByText("Cat")).toBeVisible();
  expect(screen.queryByText("Bee")).toBeNull();
  await user.type(screen.getByRole("searchbox"), "zzz");
  expect(screen.getAllByText("No matches")).toHaveLength(2);
  expect(screen.queryByText("No data available")).toBeNull();
  expect(
    screen.getAllByRole("status").map(status => status.textContent)
  ).toContain("No matches");
  await user.click(screen.getByRole("button", { name: "Clear search" }));
  expect(document.activeElement).toHaveAttribute("data-slot", "data-table");
  expect(screen.getByText("Bee")).toBeVisible();
});

it("shows placeholders first, then keeps rows while refreshing or failing", () => {
  const States = ({
    data,
    ...props
  }: {
    data: Person[];
    isLoading?: boolean;
    error?: string;
  }) => {
    const table = useDataTable({ data, columns });
    return <DataTable table={table} {...props} />;
  };
  const none: Person[] = [];
  const { rerender } = render(<States data={none} isLoading />);
  expect(screen.getByText("Loading")).toHaveAttribute("role", "status");
  expect(screen.queryByText("No data available")).toBeNull();
  rerender(<States data={people} isLoading />);
  expect(screen.getByText("Bee")).toBeVisible();
  rerender(<States data={people} error="Offline" />);
  expect(screen.getByRole("alert")).toHaveTextContent("Offline");
  expect(screen.getByText("Bee")).toBeVisible();
  rerender(<States data={none} error="Offline" />);
  expect(screen.queryByText("No data available")).toBeNull();
});

it("returns to page one on a server-side search and never claims no matches while there are some", async () => {
  const user = userEvent.setup();
  const onPaginationChange = vi.fn();
  const none: Person[] = [];
  render(
    <WithToolbar
      data={none}
      rowCount={11}
      manualPagination
      manualFiltering
      state={{
        globalFilter: "a",
        pagination: { pageIndex: 4, pageSize: 10 },
      }}
      onPaginationChange={onPaginationChange}
      onGlobalFilterChange={() => {}}
    />
  );
  expect(screen.queryByText("No matches")).toBeNull();
  expect(screen.getByText("Nothing on this page")).toBeVisible();
  await user.type(screen.getByRole("searchbox"), "b");
  const [update] = onPaginationChange.mock.calls[0];
  expect(update({ pageIndex: 4, pageSize: 10 }).pageIndex).toBe(0);
});

it("drops the page checkbox for single selection and forgets deleted rows", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<WithToolbar enableMultiRowSelection={false} />);
  expect(screen.queryByRole("checkbox", { name: /Select all/ })).toBeNull();
  await user.click(screen.getByRole("checkbox", { name: "Select row Bee" }));
  expect(screen.getByText("1 selected")).toBeVisible();
  const remaining = people.slice(1);
  rerender(<WithToolbar enableMultiRowSelection={false} data={remaining} />);
  expect(screen.queryByText("1 selected")).toBeNull();
});

const RowHarness = ({ onRowClick }: { onRowClick?: (row: Person) => void }) => {
  const table = useDataTable({ data: people, columns: rowColumns });
  return (
    <DataTable
      table={table}
      onRowClick={onRowClick}
      rowClassName={person => (person.age > 35 ? "tinted" : undefined)}
    />
  );
};

const rowColumns: DataTableColumnDef<Person>[] = [
  selectColumn<Person>(),
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <div>
        <i style={{ overflow: "hidden" }}>online</i>
        <span style={{ overflow: "hidden" }}>{row.original.name}</span>
        <span style={{ overflow: "hidden" }}>{row.original.city}</span>
      </div>
    ),
  },
  { id: "open", header: "", meta: { isFixed: true }, cell: () => <svg /> },
];

it("opens the row from a fixed column, but not from beside its checkbox", async () => {
  const onRowClick = vi.fn();
  render(<RowHarness onRowClick={onRowClick} />);
  const [select, , open] = within(screen.getAllByRole("row")[1]).getAllByRole(
    "cell"
  );
  await userEvent.click(select);
  expect(onRowClick).not.toHaveBeenCalled();
  await userEvent.click(open.firstElementChild!);
  expect(onRowClick).toHaveBeenCalledExactlyOnceWith(people[0]);
});

const setWidth = (element: HTMLElement, visible: number, full: number) => {
  vi.spyOn(element, "clientWidth", "get").mockReturnValue(visible);
  vi.spyOn(element, "scrollWidth", "get").mockReturnValue(full);
};

it("shows every text cut inside the cell, but not screen-reader text", async () => {
  render(<RowHarness />);
  const text = screen.getByText("Bee");
  const cell = text.closest("td")!;
  await userEvent.hover(cell);
  expect(cell.title).toBe("");
  await userEvent.unhover(cell);
  setWidth(within(cell).getByText("online"), 1, 40);
  setWidth(text, 20, 50);
  setWidth(within(cell).getByText("Phuket"), 20, 50);
  await userEvent.hover(cell);
  expect(cell.title).toBe("Bee\nPhuket");
});

it("adds a class to the rows that rowClassName picks", () => {
  render(<RowHarness />);
  const tinted = screen
    .getAllByRole("row")
    .filter(row => row.classList.contains("tinted"));
  expect(tinted).toHaveLength(1);
  expect(tinted[0]).toHaveTextContent("Ann");
});

describe("storageKey", () => {
  const KEY = "people-table";
  const saved = () => JSON.parse(localStorage.getItem(KEY) ?? "null");
  const moveNameRight = async () => {
    within(header(/Name/)).getByRole("button", { name: "Name" }).focus();
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
  };

  beforeEach(() => localStorage.clear());

  it("restores the layout after a remount, also in StrictMode", async () => {
    const first = render(<Harness storageKey={KEY} />);
    await moveNameRight();
    first.unmount();
    render(
      <StrictMode>
        <Harness storageKey={KEY} />
      </StrictMode>
    );
    expect(headers()).toEqual(["Age", "Name", "City"]);
    expect(saved()).toEqual({ columnOrder: ["age", "name", "city"] });
  });

  it("stores nothing until the layout changes, and clears it on reset", async () => {
    render(
      <Harness
        storageKey={KEY}
        initialState={{ columnVisibility: { city: false } }}
      />
    );
    expect(saved()).toBeNull();
    await moveNameRight();
    expect(saved()).not.toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Columns" }));
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Reset columns" })
    );
    expect(saved()).toBeNull();
    expect(
      screen
        .getAllByRole("columnheader", { hidden: true })
        .map(cell => cell.textContent)
    ).toEqual(["Name", "Age"]);
  });

  it("puts a column added since the last visit after its neighbour, also when columns load late", () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ columnOrder: ["gone", "name", "city"] })
    );
    const { rerender } = render(<Harness storageKey={KEY} columns={[]} />);
    rerender(<Harness storageKey={KEY} columns={columns} />);
    expect(headers()).toEqual(["Name", "Age", "City"]);
    expect(saved().columnOrder).toEqual(["gone", "name", "age", "city"]);
  });

  it("does not carry a layout over to another key", async () => {
    const other = JSON.stringify({ columnSizing: { age: 90 } });
    localStorage.setItem("other", other);
    const { rerender } = render(<Harness storageKey={KEY} />);
    await moveNameRight();
    rerender(<Harness storageKey="other" />);
    expect(headers()).toEqual(["Name", "Age", "City"]);
    expect(localStorage.getItem("other")).toBe(other);
    rerender(<Harness storageKey={KEY} />);
    expect(headers()).toEqual(["Age", "Name", "City"]);
  });

  it("restores the right order when the key and the columns change together", () => {
    localStorage.setItem(KEY, JSON.stringify({ columnOrder: ["age", "name"] }));
    localStorage.setItem(
      "other",
      JSON.stringify({ columnOrder: ["city", "name"] })
    );
    const { rerender } = render(
      <Harness storageKey={KEY} columns={columns.slice(0, 2)} />
    );
    rerender(<Harness storageKey="other" columns={[columns[0], columns[2]]} />);
    expect(headers()).toEqual(["City", "Name"]);
    expect(JSON.parse(localStorage.getItem("other")!).columnOrder).toEqual([
      "city",
      "name",
    ]);
  });

  it.each([
    "{broken",
    "null",
    '{"columnOrder":[1],"columnSizing":{"name":"wide"},"columnPinning":{"start":"name"},"columnVisibility":[false]}',
  ])("ignores unusable data: %s", value => {
    localStorage.setItem(KEY, value);
    render(<Harness storageKey={KEY} />);
    expect(headers()).toEqual(["Name", "Age", "City"]);
  });
});

it("moves and resizes a column by clicks alone", async () => {
  render(<Harness />);
  await choose("Name", "Move right");
  await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  await choose("Name", "Move right");
  await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  // The menu stays open while the width changes.
  const menu = await openMenu("Name");
  const item = (name: string) => within(menu).getByRole("menuitem", { name });
  expect(item("Move right")).toHaveAttribute("aria-disabled", "true");
  expect(
    screen
      .getAllByRole("columnheader", { hidden: true })
      .map(cell => cell.textContent)
  ).toEqual(["Age", "City", "Name"]);
  const width = () =>
    screen
      .getByRole("separator", { name: "Resize Name", hidden: true })
      .getAttribute("aria-valuenow");
  await userEvent.click(item("Wider"));
  expect(width()).toBe("140");
  await userEvent.click(item("Narrower"));
  await userEvent.click(item("Narrower"));
  expect(width()).toBe("60");
  expect(item("Narrower")).toHaveAttribute("aria-disabled", "true");
});

it("leaves out the column menu when a column can do nothing", () => {
  render(
    <Harness
      enableColumnPinning={false}
      enableColumnResizing={false}
      columns={[{ accessorKey: "name", meta: { isFixed: true } }]}
    />
  );
  expect(screen.queryByRole("button", { name: /column options/ })).toBeNull();
});

it("falls back to English for an undefined label", () => {
  const labels = { rows: undefined, columnMenu: undefined };
  render(<LabelledTable data={people} labels={labels} />);
  expect(
    screen.getByRole("button", { name: "Name column options" })
  ).toBeVisible();
  expect(document.body).not.toHaveTextContent(/draggable|space bar/);
});

it("shows every built-in text from meta.labels", async () => {
  const fake = Object.fromEntries(
    Object.entries(tableLabels({ options: {} })).map(([key, value]) => [
      key,
      typeof value === "string" ? `~${key}` : () => `~${key}`,
    ])
  );
  const Translated = (options: Partial<DataTableOptions<Person>>) => {
    const table = useDataTable({
      data: people,
      columns: selectable,
      meta: { labels: fake },
      initialState: { pagination: { pageIndex: 0, pageSize: 2 } },
      ...options,
    });
    return (
      <>
        <DataTableToolbar table={table} actions={<i />}>
          <DataTableSearch table={table} />
          <DataTableFilter table={table} column="city" />
        </DataTableToolbar>
        <DataTableColumnToggle table={table} />
        <DataTable table={table} isLoading={options.data?.length === 0}>
          <DataTablePagination table={table} />
          <DataTablePagination table={table} variant="simple" />
          <DataTablePagination table={table} variant="load-more" />
        </DataTable>
      </>
    );
  };
  const seen = new Set<string>();
  const collect = () =>
    document.body.innerHTML
      .match(/~\w+/g)
      ?.forEach(text => seen.add(text.slice(1)));
  const show = async (options: Partial<DataTableOptions<Person>>) => {
    const view = render(<Translated {...options} />);
    collect();
    for (const name of ["~columnMenu", "~columns", /^City/]) {
      const button = screen.queryAllByRole("button", { name })[0];
      if (!button) continue;
      await userEvent.click(button);
      await screen.findByRole("menu");
      collect();
      await userEvent.keyboard("{Escape}");
    }
    const sizes = screen.queryAllByRole("combobox")[0];
    if (sizes) await userEvent.click(sizes);
    collect();
    view.unmount();
  };
  await show({});
  await show({ initialState: { rowSelection: { 0: true } } });
  await show({ initialState: { columnPinning: { start: ["name"], end: [] } } });
  await show({ initialState: { globalFilter: "zzz" } });
  await show({
    initialState: { columnFilters: [{ id: "city", value: ["zzz"] }] },
  });
  await show({ initialState: { pagination: { pageIndex: 9, pageSize: 2 } } });
  await show({ data: [] });
  render(<LabelledTable labels={fake} />);
  collect();
  expect(Object.keys(fake).filter(key => !seen.has(key))).toEqual([]);
});

const NO_PEOPLE: Person[] = [];

const LabelledTable = ({
  data = NO_PEOPLE,
  labels,
}: {
  data?: Person[];
  labels: Partial<DataTableLabels>;
}) => {
  const table = useDataTable({ data, columns, meta: { labels } });
  return <DataTable table={table} />;
};

describe("DataTableFilter", () => {
  const staff: Person[] = [
    ...people,
    { name: "Dan", age: 30, city: "Bangkok" },
    { name: "Eve", age: 25, city: "" },
  ];

  const Filtered = ({
    options,
    ...rest
  }: Partial<DataTableOptions<Person>> & {
    options?: DataTableFilterOption[];
  }) => {
    const table = useDataTable({
      data: staff,
      columns,
      initialState: { pagination: { pageIndex: 0, pageSize: 2 } },
      ...rest,
    });
    return (
      <>
        <DataTableFilter table={table} column="city" options={options} />
        <DataTableFilter table={table} column="age" />
        <DataTableFilter table={table} column="gone" />
        <DataTable table={table}>
          <DataTablePagination table={table} />
        </DataTable>
      </>
    );
  };

  const open = async (name: RegExp) => {
    const trigger = screen
      .getAllByRole("button", { name })
      .find(button => !button.closest("table"));
    await userEvent.click(trigger!);
    return screen.findByRole("menu");
  };
  const choices = (menu: HTMLElement) =>
    within(menu)
      .getAllByRole("menuitemcheckbox")
      .map(item => item.textContent);
  const tick = (menu: HTMLElement, name: RegExp) =>
    userEvent.click(within(menu).getByRole("menuitemcheckbox", { name }));
  const close = async () => {
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  };

  it("lists values with counts, keeps any of those ticked and returns to page one", async () => {
    render(<Filtered />);
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    const menu = await open(/^City/);
    expect(choices(menu)).toEqual(["—1", "Bangkok2", "Phuket1", "Trang1"]);
    await tick(menu, /Bangkok/);
    await tick(menu, /Phuket/);
    await close();
    expect(rowRange("1–2 of 3")).toBeVisible();
    expect(
      screen.getByRole("button", { name: /Bangkok, Phuket/ })
    ).toBeVisible();
  });

  it("treats null, undefined and an empty text as one choice", async () => {
    const blanks = [null, undefined, "", "Trang"].map(city => ({
      name: String(city),
      age: 1,
      city,
    })) as Person[];
    render(<Filtered data={blanks} initialState={{}} />);
    const menu = await open(/^City/);
    expect(choices(menu)).toEqual(["—3", "Trang1"]);
    await tick(menu, /—/);
    await close();
    expect(firstColumn()).toEqual(["null", "undefined", ""]);
  });

  it("filters by text, and null clears it", () => {
    const { result } = renderHook(() => useDataTable({ data: staff, columns }));
    const names = () =>
      result.current.getFilteredRowModel().rows.map(row => row.original.name);
    act(() => result.current.getColumn("city")?.setFilterValue("bang"));
    expect(names()).toEqual(["Ann", "Dan"]);
    act(() => result.current.getColumn("city")?.setFilterValue(null));
    expect(names()).toHaveLength(5);
  });

  it("filters numbers by value, not as a range, and counts within other filters", async () => {
    render(<Filtered />);
    const ages = await open(/^Age/);
    await tick(ages, /^20/);
    await tick(ages, /^40/);
    await close();
    expect(firstColumn()).toEqual(["Ann", "Cat"]);
    expect(choices(await open(/^City/))).toEqual(["Bangkok1", "Trang1"]);
  });

  it("offers to clear filters that leave nothing", async () => {
    render(
      <Filtered
        initialState={{
          globalFilter: "Bee",
          columnFilters: [{ id: "city", value: ["Trang"] }],
        }}
      />
    );
    expect(screen.getByText("No row fits the current filters.")).toBeVisible();
    await userEvent.click(
      screen.getByRole("button", { name: "Clear filters" })
    );
    expect(firstColumn()).toHaveLength(5);
  });

  it("with a server, shows the given options and reports the values", async () => {
    const onColumnFiltersChange = vi.fn();
    const onPaginationChange = vi.fn();
    render(
      <Filtered
        manualFiltering
        manualPagination
        rowCount={50}
        onColumnFiltersChange={onColumnFiltersChange}
        onPaginationChange={onPaginationChange}
        options={[
          { value: "TRG", label: "Trang", count: 12 },
          { value: "BKK", label: "Bangkok" },
        ]}
      />
    );
    const menu = await open(/^City/);
    expect(choices(menu)).toEqual(["Trang12", "Bangkok"]);
    await tick(menu, /Trang/);
    expect(onColumnFiltersChange.mock.calls[0][0]([])).toEqual([
      { id: "city", value: ["TRG"] },
    ]);
    expect(onPaginationChange).toHaveBeenCalled();
    expect(firstColumn()).toHaveLength(5);
  });
});

it("warns when rows are hidden with no way to reach them", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const many = Array.from({ length: 11 }, (_, index) => ({
    ...people[0],
    name: `Person ${index}`,
  }));
  const Plain = (options: Partial<DataTableOptions<Person>>) => (
    <DataTable table={useDataTable({ data: many, columns, ...options })} />
  );
  const { unmount } = render(<Plain />);
  expect(firstColumn()).toHaveLength(10);
  expect(warn).toHaveBeenCalledOnce();
  unmount();
  const all = render(<Plain manualPagination />);
  expect(firstColumn()).toHaveLength(11);
  all.unmount();
  render(<Plain data={many.slice(0, 10)} rowCount={100} />).unmount();
  const PagerOutside = () => {
    const table = useDataTable({ data: many, columns });
    return (
      <>
        <DataTable table={table} />
        <DataTablePagination table={table} />
      </>
    );
  };
  render(<PagerOutside />);
  expect(warn).toHaveBeenCalledOnce();
  warn.mockRestore();
});

it("draws no border or corners when it is not framed", () => {
  const Plain = ({ framed }: { framed?: boolean }) => (
    <DataTable
      table={useDataTable({ data: people, columns })}
      framed={framed}
    />
  );
  const { container, rerender } = render(<Plain />);
  const classes = () =>
    [...container.querySelectorAll("[data-slot^=data-table]")].flatMap(
      element => [...element.classList]
    );
  expect(classes()).toEqual(expect.arrayContaining(["border", "rounded-lg"]));
  rerender(<Plain framed={false} />);
  expect(classes().filter(name => /^(border|rounded)/.test(name))).toEqual([]);
});
