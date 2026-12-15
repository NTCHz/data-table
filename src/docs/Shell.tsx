import { cn } from "cn";
import { Menu, Moon, Sun, Table2 } from "lucide-react";
import { useState, type FC, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";

import { EXAMPLES, GUIDES, hrefOf } from "./catalog";
import { Link } from "./router";

const GROUPS = [
  { label: "Getting started", pages: GUIDES },
  { label: "Examples", pages: EXAMPLES },
];

const Brand: FC = () => (
  <Link
    href="/"
    className="flex items-center gap-2 rounded-md font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
  >
    <Table2 aria-hidden className="size-5" />
    data-table
  </Link>
);

const ThemeToggle: FC = () => {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  const toggle = () => {
    document.documentElement.classList.toggle("dark", !dark);
    setDark(!dark);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={toggle}
    >
      {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </Button>
  );
};

const Nav: FC<{ active?: string; onNavigate?: () => void }> = ({
  active,
  onNavigate,
}) => (
  <nav aria-label="Docs" className="grid gap-6 overflow-y-auto">
    {GROUPS.map(({ label, pages }) => (
      <div key={label}>
        <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">
          {label}
        </p>
        <ul className="grid gap-0.5">
          {pages.map(page => (
            <li key={page.id}>
              <Link
                href={hrefOf(page.id)}
                onClick={onNavigate}
                aria-current={page.id === active ? "page" : undefined}
                className={cn(
                  "flex h-8 items-center rounded-md px-2 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset pointer-coarse:h-11",
                  page.id === active
                    ? "bg-muted font-medium"
                    : "text-muted-foreground"
                )}
              >
                {page.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </nav>
);

export const Shell: FC<{ active?: string; children: ReactNode }> = ({
  active,
  children,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-svh">
      <a
        href="#content"
        className="fixed top-2 left-2 z-50 -translate-y-16 rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:translate-y-0 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background px-4">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open docs menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <Menu aria-hidden />
        </Button>
        <Brand />
        <a
          href="https://github.com/NTCHz/data-table"
          className="ml-auto rounded-md px-2 py-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          GitHub
        </a>
        <ThemeToggle />
      </header>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="p-4 pt-14">
          <SheetTitle className="sr-only">Docs menu</SheetTitle>
          <SheetDescription className="sr-only">
            Guides and examples
          </SheetDescription>
          <Nav active={active} onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <aside className="fixed top-14 bottom-0 left-0 hidden w-60 flex-col border-r px-3 py-6 md:flex">
        <Nav active={active} />
      </aside>
      <main
        id="content"
        tabIndex={-1}
        className="px-4 pb-16 outline-none md:pr-8 md:pl-68"
      >
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
    </div>
  );
};
