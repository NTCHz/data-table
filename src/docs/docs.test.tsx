import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readdirSync } from "node:fs";

import App from "./App";
import { EXAMPLES, GUIDES, hrefOf } from "./catalog";

const open = (path: string) => {
  window.history.replaceState(null, "", path);
  return render(<App />);
};

it("has one demo per example page", () => {
  const demos = readdirSync("src/docs/demos")
    .filter(file => file.endsWith(".tsx"))
    .map(file => file.replace(".tsx", ""));
  expect(demos.sort()).toEqual(EXAMPLES.map(page => page.id).sort());
});

it.each([...GUIDES, ...EXAMPLES])("renders $id", ({ id, label }) => {
  open(hrefOf(id));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(label);
  expect(document.title).toBe(`${label} · data-table`);
  expect(
    screen.getByRole("link", { name: label, current: "page" })
  ).toBeVisible();
});

it("shows a not-found page for an unknown address", () => {
  open("/docs/nope");
  expect(screen.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

it("server-side demo sorts on the server and returns to page one", async () => {
  const user = userEvent.setup();
  open("/docs/server-side");
  expect(await screen.findByText("ORD-001")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Next page" }));
  expect(await screen.findByText("ORD-006")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Total" }));
  expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute(
    "aria-current",
    "page"
  );
  expect(await screen.findByText("959")).toBeVisible();
});
