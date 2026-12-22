import React from "react";

interface RadioGroupContextValue {
  name: string;
  value: string | undefined;
  disabled: boolean;
  describedBy: string | undefined;
  select: (value: string) => void;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(
  null,
);

export interface RadioGroupProps
  extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange"> {
  /** The group's visible name, rendered as the fieldset's legend. */
  legend: React.ReactNode;
  /** Help text read after the legend. */
  hint?: React.ReactNode;
  /** An error message for the group as a whole. */
  error?: React.ReactNode;
  /** The selected value, for a controlled group. */
  value?: string;
  /** The value selected first, for an uncontrolled group. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Shared `name` for the native radios. Generated when left out. */
  name?: string;
  orientation?: "vertical" | "horizontal";
  children: React.ReactNode;
}

const legendClasses = [
  "mb-2",
  "text-sm",
  "font-medium",
  "[font-family:var(--vde-font-body)]",
  "[color:var(--vde-color-foreground)]",
].join(" ");

const noteClasses = [
  "[font-size:var(--vde-font-size-ui)]",
  "[line-height:var(--vde-line-height-normal)]",
].join(" ");

/**
 * RadioGroup — a fieldset of native radio inputs. Native radios give the
 * keyboard model for free: Tab moves into the group onto the checked option,
 * and the arrow keys move and select within it. The group supplies the shared
 * `name`, the legend and the description.
 *
 * @example
 * ```tsx
 * <RadioGroup legend="Plan" defaultValue="free">
 *   <Radio value="free" label="Free" />
 *   <Radio value="pro" label="Pro" description="$8 a month" />
 * </RadioGroup>
 * ```
 */
export const RadioGroup = React.forwardRef<HTMLFieldSetElement, RadioGroupProps>(
  (
    {
      legend,
      hint,
      error,
      value,
      defaultValue,
      onValueChange,
      name,
      orientation = "vertical",
      disabled = false,
      className = "",
      children,
      ...props
    },
    ref,
  ) => {
    const generated = React.useId();
    const groupName = name ?? `radio-${generated}`;
    const [internal, setInternal] = React.useState(defaultValue);
    const selected = value ?? internal;
    const hintId = hint ? `${groupName}-hint` : undefined;
    const errorId = error ? `${groupName}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

    const select = React.useCallback(
      (next: string) => {
        if (value === undefined) setInternal(next);
        onValueChange?.(next);
      },
      [onValueChange, value],
    );

    const context = React.useMemo<RadioGroupContextValue>(
      () => ({ name: groupName, value: selected, disabled, describedBy, select }),
      [groupName, selected, disabled, describedBy, select],
    );

    return (
      <fieldset
        ref={ref}
        disabled={disabled}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className={["m-0 min-w-0 border-0 p-0", className].join(" ")}
        {...props}
      >
        <legend className={legendClasses}>{legend}</legend>
        {hint ? (
          <p
            id={hintId}
            className={`-mt-1 mb-2 ${noteClasses} [color:var(--vde-color-muted-foreground)]`}
          >
            {hint}
          </p>
        ) : null}
        <div
          className={
            orientation === "horizontal"
              ? "flex flex-wrap gap-x-6 gap-y-2"
              : "flex flex-col gap-2"
          }
        >
          <RadioGroupContext.Provider value={context}>
            {children}
          </RadioGroupContext.Provider>
        </div>
        {error ? (
          <p
            id={errorId}
            className={`mt-2 font-medium ${noteClasses} [color:var(--vde-color-danger)]`}
          >
            {error}
          </p>
        ) : null}
      </fieldset>
    );
  },
);

RadioGroup.displayName = "RadioGroup";

export interface RadioProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "type" | "name" | "checked" | "defaultChecked" | "onChange" | "value"
  > {
  value: string;
  label: React.ReactNode;
  /** A second line under the label, tied to the radio with aria-describedby. */
  description?: React.ReactNode;
}

const radioClasses = [
  "mt-0.5",
  "h-4",
  "w-4",
  "shrink-0",
  "cursor-pointer",
  "[accent-color:var(--vde-color-accent)]",
  "focus-visible:[outline:2px_solid_var(--vde-color-ring)]",
  "focus-visible:[outline-offset:2px]",
  "disabled:cursor-not-allowed",
  "disabled:opacity-50",
].join(" ");

/** Radio — one option in a `RadioGroup`. Must be rendered inside one. */
export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  ({ value, label, description, id, className = "", disabled, ...props }, ref) => {
    const group = React.useContext(RadioGroupContext);
    if (!group) {
      throw new Error("Radio must be rendered inside a RadioGroup");
    }
    const generated = React.useId();
    const radioId = id ?? `${group.name}-${generated}`;
    const descriptionId = description ? `${radioId}-description` : undefined;

    return (
      <div className="flex items-start gap-2">
        <input
          ref={ref}
          type="radio"
          id={radioId}
          name={group.name}
          value={value}
          checked={group.value === value}
          onChange={() => group.select(value)}
          disabled={disabled}
          aria-describedby={descriptionId}
          className={[radioClasses, className].join(" ")}
          {...props}
        />
        <div className="flex flex-col">
          <label
            htmlFor={radioId}
            className="cursor-pointer text-sm [font-family:var(--vde-font-body)] [color:var(--vde-color-foreground)] [line-height:var(--vde-line-height-ui)]"
          >
            {label}
          </label>
          {description ? (
            <span
              id={descriptionId}
              className={`${noteClasses} [color:var(--vde-color-muted-foreground)]`}
            >
              {description}
            </span>
          ) : null}
        </div>
      </div>
    );
  },
);

Radio.displayName = "Radio";
