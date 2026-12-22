import React from "react";
import { Label } from "./Label";

export interface FieldProps {
  /** The visible label. Required: a control without a name fails the floor. */
  label: React.ReactNode;
  /** Help text shown under the label and read after it by screen readers. */
  hint?: React.ReactNode;
  /** An error message. When set, the control is marked `aria-invalid`. */
  error?: React.ReactNode;
  /** Marks the control `required` and adds a visible "Required" note. */
  required?: boolean;
  /** Overrides the generated id for the control. */
  id?: string;
  className?: string;
  /** Exactly one form control, such as `Input`, `Textarea` or a native `select`. */
  children: React.ReactElement;
}

type ControlProps = {
  id?: string;
  required?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
};

const hintClasses = [
  "[font-size:var(--vde-font-size-ui)]",
  "[line-height:var(--vde-line-height-normal)]",
  "[color:var(--vde-color-muted-foreground)]",
].join(" ");

const errorClasses = [
  "[font-size:var(--vde-font-size-ui)]",
  "[line-height:var(--vde-line-height-normal)]",
  "font-medium",
  "[color:var(--vde-color-danger)]",
].join(" ");

/**
 * Field — wires a label, an optional hint and an optional error message to one
 * form control, so the control is named and described without hand-written
 * ids. The control gets `id`, `aria-describedby` (hint, then error) and, when
 * there is an error, `aria-invalid`. Ids the control already has are kept.
 *
 * @example
 * ```tsx
 * <Field label="Email" hint="We only use it for receipts." error={errors.email}>
 *   <Input type="email" autoComplete="email" />
 * </Field>
 * ```
 */
export function Field({
  label,
  hint,
  error,
  required = false,
  id,
  className = "",
  children,
}: FieldProps): JSX.Element {
  const generated = React.useId();
  const control = React.Children.only(children) as React.ReactElement<ControlProps>;
  const controlId = control.props.id ?? id ?? `field-${generated}`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;

  const describedBy = [control.props["aria-describedby"], hintId, errorId]
    .filter(Boolean)
    .join(" ");

  const wired = React.cloneElement(control, {
    id: controlId,
    required: required || control.props.required,
    "aria-describedby": describedBy || undefined,
    "aria-invalid": error ? true : control.props["aria-invalid"],
  });

  return (
    <div className={["flex flex-col gap-1.5", className].join(" ")}>
      <Label htmlFor={controlId}>
        {label}
        {required ? (
          <span className={hintClasses}>(required)</span>
        ) : null}
      </Label>
      {hint ? (
        <p id={hintId} className={hintClasses}>
          {hint}
        </p>
      ) : null}
      {wired}
      {error ? (
        <p id={errorId} className={errorClasses}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
