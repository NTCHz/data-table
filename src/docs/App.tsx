import { createElement, useEffect, type FC } from "react";

import { EXAMPLES, GUIDES } from "./catalog";
import { ExamplePage } from "./ExamplePage";
import { ApiReference, Installation, Introduction } from "./Guides";
import { LINK, PageTitle } from "./Prose";
import { Link, usePath } from "./router";
import { Shell } from "./Shell";

const GUIDE_PAGES: Record<string, FC> = {
  introduction: Introduction,
  installation: Installation,
  api: ApiReference,
};

const App: FC = () => {
  const path = usePath();
  const id =
    path === "/" ? "introduction" : path.match(/^\/docs\/([\w-]+)\/?$/)?.[1];
  const example = EXAMPLES.find(page => page.id === id);
  const guide = GUIDES.find(page => page.id === id);
  const page = example ?? guide;

  useEffect(() => {
    document.title = `${page?.label ?? "Page not found"} · data-table`;
  }, [page]);

  return (
    <Shell active={page?.id}>
      {example && <ExamplePage key={example.id} page={example} />}
      {guide && createElement(GUIDE_PAGES[guide.id])}
      {!page && (
        <article>
          <PageTitle
            title="Page not found"
            lead="There is no docs page at this address."
          />
          <Link href="/" className={LINK}>
            Back to the introduction
          </Link>
        </article>
      )}
    </Shell>
  );
};

export default App;
