import { cn } from "cn";
import type { ComponentProps, FC, ReactNode } from "react";

export const PageTitle: FC<{ title: string; lead: string }> = ({
  title,
  lead,
}) => (
  <header className="pt-6 pb-8 md:pt-12">
    <h1 className="text-3xl font-semibold tracking-tight text-balance">
      {title}
    </h1>
    <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{lead}</p>
  </header>
);

export const H2: FC<ComponentProps<"h2">> = ({ className, ...props }) => (
  <h2
    className={cn("mt-12 mb-3 text-xl font-semibold tracking-tight", className)}
    {...props}
  />
);

export const P: FC<ComponentProps<"p">> = ({ className, ...props }) => (
  <p className={cn("my-3 max-w-2xl leading-relaxed", className)} {...props} />
);

export const C: FC<ComponentProps<"code">> = ({ className, ...props }) => (
  <code
    className={cn(
      "rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.8125rem] whitespace-nowrap",
      className
    )}
    {...props}
  />
);

export const LINK =
  "font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground";

export const UL: FC<ComponentProps<"ul">> = ({ className, ...props }) => (
  <ul
    className={cn(
      "my-3 grid max-w-2xl list-disc gap-1.5 pl-5 leading-relaxed marker:text-muted-foreground",
      className
    )}
    {...props}
  />
);

export const PropTable: FC<{
  head: readonly string[];
  rows: readonly (readonly [string, ...ReactNode[]])[];
}> = ({ head, rows }) => (
  <div className="my-4 overflow-x-auto rounded-lg border">
    <table className="w-full text-left text-sm">
      <thead className="bg-muted/50 text-muted-foreground">
        <tr>
          {head.map(cell => (
            <th key={cell} className="px-4 py-2.5 font-medium">
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(row => (
          <tr key={row[0]} className="border-t align-top">
            {row.map((cell, index) => (
              <td key={index} className="px-4 py-2.5">
                {index === 0 ? <C>{cell}</C> : cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
