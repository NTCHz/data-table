import { readFileSync } from "node:fs";
import registry from "../registry.json";

const PROVIDED = ["react", "@/lib/utils"];
const [item] = registry.items;

const importsOf = (path: string) =>
  [...readFileSync(path, "utf8").matchAll(/from "([^"]+)"/g)].map(m => m[1]);

it("declares everything the shipped files import", () => {
  const own = item.files.map(file =>
    file.path.replace("src/", "@/").replace(/\.tsx?$/, "")
  );
  const declared = [
    ...PROVIDED,
    ...own,
    ...item.dependencies.map(dep => dep.replace(/(?<=.)@.*$/, "")),
    ...item.registryDependencies.map(dep => `@/components/ui/${dep}`),
  ];
  const imported = item.files.flatMap(file => importsOf(file.path));
  expect(imported.length).toBeGreaterThan(0);
  expect(imported.filter(name => !declared.includes(name))).toEqual([]);
});

it("installs each file where its imports expect it", () => {
  const misplaced = item.files.filter(
    file => file.target !== file.path.replace("src/components/ui/", "@ui/")
  );
  expect(misplaced).toEqual([]);
});
