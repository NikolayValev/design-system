import React from "react";
import { Button, type ButtonProps } from "./Button";

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterGroupProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  /** What the group filters, for screen readers: "Filter projects". */
  label: string;
  options: FilterOption[];
  /** The option in use. */
  value: string;
  onValueChange: (value: string) => void;
  size?: ButtonProps["size"];
}

/**
 * FilterGroup — a row of buttons that narrows a list, one choice at a time.
 * The choice in use is marked with `aria-pressed` as well as the accent fill.
 * The buttons wrap onto a second line on a narrow screen and never scroll
 * sideways. Keep the choice in the address with `useQueryParam`.
 *
 * @example
 * ```tsx
 * const [type, setType] = useQueryParam("type");
 *
 * <FilterGroup
 *   label="Filter projects"
 *   options={[{ value: "all", label: "All" }, { value: "games", label: "Games" }]}
 *   value={type ?? "all"}
 *   onValueChange={(next) => setType(next === "all" ? null : next)}
 * />
 * ```
 */
export const FilterGroup = React.forwardRef<HTMLDivElement, FilterGroupProps>(
  (
    {
      label,
      options,
      value,
      onValueChange,
      size = "md",
      className = "",
      ...props
    },
    ref,
  ) => (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={["flex flex-wrap [gap:var(--vde-space-sm)]", className].join(
        " ",
      )}
      {...props}
    >
      {options.map((option) => (
        <Button
          key={option.value}
          size={size}
          variant={option.value === value ? "default" : "outline"}
          aria-pressed={option.value === value}
          onClick={() => onValueChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  ),
);

FilterGroup.displayName = "FilterGroup";
