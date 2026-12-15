import { rowHeight, tableTokens } from "./data-table-styles";

const token = (style: object, name: string) =>
  (style as Record<string, string>)[name];

it("lets the appearance win over the variant's colours", () => {
  const style = tableTokens("minimal", "solid", "default");
  expect(token(style, "--dt-header")).toBe("var(--primary)");
  expect(token(style, "--dt-surface")).toBe("var(--background)");
});

it("reserves the measured row height for each layout", () => {
  expect(rowHeight("grid", "compact")).toBe(33);
  expect(rowHeight("grid", "default")).toBe(45);
  expect(rowHeight("cards", "default")).toBe(54);
});
