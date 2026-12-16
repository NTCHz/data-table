import type { CSSProperties } from "react";

export type DataTableVariant =
  "grid" | "lines" | "striped" | "minimal" | "cards";
export type DataTableAppearance =
  "default" | "soft" | "solid" | "contrast" | "glass";
export type DataTableDensity = "compact" | "default" | "comfortable";

type Tokens = Record<`--dt-${string}`, string>;

const mix = (color: string, percent: number, base = "transparent") =>
  `color-mix(in oklab, ${color} ${percent}%, ${base})`;

const BORDER = "var(--border)";
const PRIMARY = "var(--primary)";

const BASE: Tokens = {
  "--dt-surface": "var(--card)",
  "--dt-stripe": "var(--dt-surface)",
  "--dt-line-width": "1px",
  // --table-header: set it in your theme when this mix does not suit your cards.
  "--dt-header": `var(--table-header, ${mix("var(--muted)", 20, "var(--background)")})`,
  "--dt-header-fg": "var(--muted-foreground)",
  "--dt-header-strong": "var(--foreground)",
  "--dt-header-active": PRIMARY,
  "--dt-header-line": mix(BORDER, 50),
  "--dt-column-line": mix(BORDER, 30),
  "--dt-footer": mix("var(--muted)", 20),
  "--dt-page": PRIMARY,
  "--dt-page-fg": "var(--primary-foreground)",
};

const NO_COLUMN_LINES: Tokens = {
  // Not a transparent line: cell backgrounds stop at it and leave a gap.
  "--dt-line-width": "0px",
};

const VARIANTS: Record<DataTableVariant, Tokens> = {
  grid: {},
  lines: NO_COLUMN_LINES,
  striped: {
    ...NO_COLUMN_LINES,
    "--dt-stripe": mix("var(--foreground)", 5, "var(--dt-surface)"),
  },
  minimal: {
    ...NO_COLUMN_LINES,
    "--dt-surface": "var(--background)",
    "--dt-header": "var(--background)",
    "--dt-footer": "transparent",
  },
  cards: { ...NO_COLUMN_LINES, "--dt-footer": "transparent" },
};

// Applied after the variant, so a colour here wins over the variant's own.
const APPEARANCES: Record<DataTableAppearance, Tokens> = {
  default: {},
  soft: {
    "--dt-header": mix(PRIMARY, 12, "var(--card)"),
    "--dt-header-fg": mix(PRIMARY, 35, "var(--foreground)"),
    "--dt-header-active": mix(PRIMARY, 60, "var(--foreground)"),
    "--dt-page": mix(PRIMARY, 18),
    "--dt-page-fg": "var(--foreground)",
  },
  solid: {
    "--dt-header": PRIMARY,
    "--dt-header-fg": "var(--primary-foreground)",
    "--dt-header-strong": "var(--primary-foreground)",
    "--dt-header-active": "var(--primary-foreground)",
  },
  contrast: {
    "--dt-header": "var(--foreground)",
    "--dt-header-fg": "var(--background)",
    "--dt-header-strong": "var(--background)",
    "--dt-header-active": "var(--background)",
    "--dt-page": "var(--foreground)",
    "--dt-page-fg": "var(--background)",
  },
  glass: {
    "--dt-surface": mix("var(--card)", 55),
    // Opaque: rows scroll under it.
    "--dt-header": "var(--card)",
    "--dt-footer": mix("var(--card)", 90),
  },
};

const DENSITIES: Record<
  DataTableDensity,
  { x: number; y: number; header: number }
> = {
  compact: { x: 12, y: 6, header: 32 },
  default: { x: 16, y: 12, header: 40 },
  comfortable: { x: 20, y: 18, header: 48 },
};

const LINE_HEIGHT = 20;
const ROW_BORDER = 1;
/** Space between rows of the `cards` variant. */
export const CARD_GAP = 8;

export const rowHeight = (
  variant: DataTableVariant,
  density: DataTableDensity
) => {
  const content = LINE_HEIGHT + DENSITIES[density].y * 2;
  return variant === "cards"
    ? content + ROW_BORDER * 2 + CARD_GAP
    : content + ROW_BORDER;
};

export const tableTokens = (
  variant: DataTableVariant,
  appearance: DataTableAppearance,
  density: DataTableDensity
): CSSProperties => {
  const { x, y, header } = DENSITIES[density];
  return {
    ...BASE,
    ...VARIANTS[variant],
    ...APPEARANCES[appearance],
    "--dt-x": `${x}px`,
    "--dt-y": `${y}px`,
    "--dt-header-height": `${header}px`,
  } as CSSProperties;
};
