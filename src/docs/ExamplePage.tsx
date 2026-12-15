import { ArrowLeft, ArrowRight } from "lucide-react";
import { createElement, type FC } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { EXAMPLES, hrefOf, type Page } from "./catalog";
import { Code } from "./Code";
import { LINK, P, PageTitle } from "./Prose";
import { Link } from "./router";

const demos = import.meta.glob<FC>("./demos/*.tsx", {
  eager: true,
  import: "default",
});
const sources = import.meta.glob<string>("./demos/*.tsx", {
  eager: true,
  import: "default",
  query: "?raw",
});

const PREV_NEXT =
  "grid gap-0.5 rounded-lg border px-4 py-3 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50";

const PrevNext: FC<{ page: Page }> = ({ page }) => {
  const index = EXAMPLES.indexOf(page);
  const prev = EXAMPLES[index - 1];
  const next = EXAMPLES[index + 1];
  return (
    <nav
      aria-label="Previous and next example"
      className="mt-16 grid gap-3 border-t pt-6 sm:grid-cols-2"
    >
      {prev && (
        <Link href={hrefOf(prev.id)} className={PREV_NEXT}>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowLeft aria-hidden className="size-3.5" /> Previous
          </span>
          <span className="font-medium">{prev.label}</span>
        </Link>
      )}
      {next && (
        <Link
          href={hrefOf(next.id)}
          className={`${PREV_NEXT} text-right sm:col-start-2`}
        >
          <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
            Next <ArrowRight aria-hidden className="size-3.5" />
          </span>
          <span className="font-medium">{next.label}</span>
        </Link>
      )}
    </nav>
  );
};

export const ExamplePage: FC<{ page: Page }> = ({ page }) => {
  const file = `./demos/${page.id}.tsx`;
  return (
    <article>
      <PageTitle title={page.label} lead={page.lead} />
      <Tabs defaultValue="preview">
        <TabsList variant="line">
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
        </TabsList>
        <TabsContent value="preview" className="pt-2">
          {createElement(demos[file])}
        </TabsContent>
        <TabsContent value="code">
          <Code code={sources[file]} />
        </TabsContent>
      </Tabs>
      <P className="text-sm text-muted-foreground">
        The examples share{" "}
        <a
          className={LINK}
          href="https://github.com/NTCHz/data-table/blob/main/src/docs/demos/orders.ts"
        >
          orders.ts
        </a>
        , a list of 57 made-up orders.
      </P>
      <PrevNext page={page} />
    </article>
  );
};
