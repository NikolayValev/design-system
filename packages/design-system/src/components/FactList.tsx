import React from "react";

export interface Fact {
  label: string;
  value: React.ReactNode;
}

export interface FactListProps extends React.HTMLAttributes<HTMLDListElement> {
  facts: Fact[];
}

/**
 * FactList — short labelled facts, such as a project's role, year and stack,
 * as a real `dl`. Labels share one column, so the values line up however long
 * a label is. Put it in a `Card` for a panel, or on the page as it is.
 *
 * @example
 * ```tsx
 * <FactList
 *   facts={[
 *     { label: "Role", value: "Design and code" },
 *     { label: "Source", value: <a href="https://github.com/…">GitHub</a> },
 *   ]}
 * />
 * ```
 */
export const FactList = React.forwardRef<HTMLDListElement, FactListProps>(
  ({ facts, className = "", ...props }, ref) => (
    <dl
      ref={ref}
      className={[
        "m-0",
        "grid",
        "grid-cols-[fit-content(40%)_minmax(0,1fr)]",
        "[column-gap:var(--vde-space-lg)]",
        "[font-family:var(--vde-font-body)]",
        className,
      ].join(" ")}
      {...props}
    >
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="col-span-full grid grid-cols-subgrid items-baseline [padding-block:var(--vde-space-sm)] [&:not(:first-child)]:[border-top:var(--vde-border-width)_solid_var(--vde-color-border)]"
        >
          <dt className="[font-family:var(--vde-font-mono)] [font-size:var(--vde-font-size-caption)] [line-height:var(--vde-line-height-ui)] [letter-spacing:var(--vde-letter-spacing-wide)] [text-transform:var(--vde-label-transform)] [color:var(--vde-color-muted-foreground)]">
            {fact.label}
          </dt>
          <dd className="m-0 min-w-0 font-medium break-words [font-size:var(--vde-font-size-body)] [line-height:var(--vde-line-height-normal)]">
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  ),
);

FactList.displayName = "FactList";
