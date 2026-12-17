"use no memo";
// Column objects keep their identity while their getters change, so React
// Compiler would cache stale pin and size values.

import {
  columnLabel,
  fitColumn,
  isMovable,
  movableNeighbour,
  moveColumn,
  resizeColumn,
} from "@/components/ui/data-table/columns";
import { tableLabels } from "@/components/ui/data-table/labels";
import type {
  DataTableColumn,
  DataTableInstance,
} from "@/components/ui/data-table/use-data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { RowData } from "@tanstack/react-table";
import {
  ArrowLeft,
  ArrowRight,
  EllipsisVertical,
  FoldHorizontal,
  MoveHorizontal,
  Pin,
  PinOff,
  UnfoldHorizontal,
} from "lucide-react";
import { useRef, type MouseEvent, type SyntheticEvent } from "react";

const RESIZE_STEP = 40;

const stopPropagation = (event: SyntheticEvent) => event.stopPropagation();

// So a column can grow several steps in a row. Radix checks defaultPrevented,
// Base UI has its own method.
const keepOpen = (event: MouseEvent) => {
  event.preventDefault();
  (event as { preventBaseUIHandler?: () => void }).preventBaseUIHandler?.();
};

type DataTableColumnMenuProps<TData extends RowData> = {
  table: DataTableInstance<TData>;
  column: DataTableColumn<TData>;
  canReorder: boolean;
};

/** Everything a drag does, by click or tap. */
export const DataTableColumnMenu = <TData extends RowData>({
  table,
  column,
  canReorder,
}: DataTableColumnMenuProps<TData>) => {
  const ref = useRef<HTMLSpanElement>(null);
  const labels = tableLabels(table);
  const align = column.columnDef.meta?.align ?? "start";
  const { minSize = 0, maxSize = Infinity } = column.columnDef;
  const size = column.getSize();
  const isPinned = column.getIsPinned() !== false;
  const canMove = canReorder && isMovable(column);
  const canResize = column.getCanResize();
  const canPin = column.getCanPin();
  if (!canMove && !canResize && !canPin) return null;

  const moveItem = (step: -1 | 1) => {
    const neighbour = movableNeighbour(table, column, step);
    return (
      <DropdownMenuItem
        disabled={!neighbour}
        onClick={() => neighbour && moveColumn(table, column.id, neighbour.id)}
      >
        {step < 0 ? <ArrowLeft aria-hidden /> : <ArrowRight aria-hidden />}
        {step < 0 ? labels.moveLeft : labels.moveRight}
      </DropdownMenuItem>
    );
  };

  const resizeItem = (step: -1 | 1) => (
    <DropdownMenuItem
      disabled={step < 0 ? size <= minSize : size >= maxSize}
      onClick={event => {
        keepOpen(event);
        resizeColumn(table, column, size + step * RESIZE_STEP);
      }}
    >
      {step < 0 ? (
        <FoldHorizontal aria-hidden />
      ) : (
        <UnfoldHorizontal aria-hidden />
      )}
      {step < 0 ? labels.narrower : labels.wider}
    </DropdownMenuItem>
  );

  return (
    // React events bubble from the menu to the header, which would start a drag.
    <span
      ref={ref}
      onPointerDown={stopPropagation}
      onKeyDown={stopPropagation}
      className={cn(
        "relative z-1 flex shrink-0",
        { start: "ml-auto", center: "", end: "mr-auto" }[align],
        // Out of the flow while hidden, so it takes no width from the label.
        !isPinned &&
          "pointer-fine:absolute pointer-fine:inset-y-0 pointer-fine:my-auto pointer-fine:h-fit",
        !isPinned &&
          (align === "end" ? "pointer-fine:left-2" : "pointer-fine:right-2")
      )}
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={labels.columnMenu(columnLabel(column))}
          className={cn(
            // 24px to hit, 16px of the label's room
            "-mx-1 cursor-pointer rounded p-1.5 transition-colors outline-none hover:text-(--dt-header-strong) focus-visible:ring-2 focus-visible:ring-current",
            isPinned
              ? "text-(--dt-header-active)"
              : "text-current/60 pointer-fine:bg-(--dt-header) pointer-fine:opacity-0 pointer-fine:group-hover/head:opacity-100 pointer-fine:focus-visible:opacity-100 pointer-fine:aria-expanded:opacity-100"
          )}
        >
          {isPinned ? (
            <Pin aria-hidden className="size-3" />
          ) : (
            <EllipsisVertical aria-hidden className="size-3" />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          {canMove && moveItem(-1)}
          {canMove && moveItem(1)}
          {canResize && resizeItem(-1)}
          {canResize && resizeItem(1)}
          {canResize && (
            <DropdownMenuItem
              onClick={() => fitColumn(table, column, ref.current)}
            >
              <MoveHorizontal aria-hidden />
              {labels.fitWidth}
            </DropdownMenuItem>
          )}
          {canPin && (
            <DropdownMenuItem
              onClick={() => column.pin(isPinned ? false : "start")}
            >
              {isPinned ? <PinOff aria-hidden /> : <Pin aria-hidden />}
              {isPinned ? labels.unpin : labels.pin}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </span>
  );
};
