import React from "react";

type HeadingLevel = 2 | 3 | 4 | 5 | 6;

interface AccordionContextValue {
  isOpen: (value: string) => boolean;
  toggle: (value: string) => void;
  headingLevel: HeadingLevel;
}

const AccordionContext = React.createContext<AccordionContextValue | null>(
  null,
);

interface ItemContextValue {
  value: string;
  open: boolean;
  disabled: boolean;
  triggerId: string;
  contentId: string;
}

const ItemContext = React.createContext<ItemContextValue | null>(null);

function useAccordion(component: string): AccordionContextValue {
  const context = React.useContext(AccordionContext);
  if (!context)
    throw new Error(`${component} must be rendered inside Accordion`);
  return context;
}

function useItem(component: string): ItemContextValue {
  const context = React.useContext(ItemContext);
  if (!context)
    throw new Error(`${component} must be rendered inside AccordionItem`);
  return context;
}

interface AccordionBaseProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange"
> {
  /**
   * The heading level of each trigger, so the accordion fits the page's
   * outline. Defaults to 3.
   */
  headingLevel?: HeadingLevel;
  children: React.ReactNode;
}

export interface AccordionSingleProps extends AccordionBaseProps {
  /** One section open at a time. */
  type: "single";
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Whether the open section can be closed, leaving none open. Defaults to true. */
  collapsible?: boolean;
}

export interface AccordionMultipleProps extends AccordionBaseProps {
  /** Any number of sections open at once. */
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

/**
 * Accordion — stacked sections that open and close. Built to the WAI-ARIA
 * accordion pattern: each trigger is a button inside a heading, with
 * `aria-expanded` and `aria-controls`; each panel is a region labelled by
 * its trigger. Up and Down move between triggers, Home and End jump to the
 * first and last.
 *
 * @example
 * ```tsx
 * <Accordion type="single" defaultValue="shipping">
 *   <AccordionItem value="shipping">
 *     <AccordionTrigger>Shipping</AccordionTrigger>
 *     <AccordionContent>Orders ship in two days.</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(
  (props, ref) => {
    // Pull out every prop that is not a DOM attribute; the rest go on the root div.
    const {
      type,
      value: _value,
      defaultValue: _defaultValue,
      onValueChange: _onValueChange,
      collapsible: _collapsible,
      headingLevel = 3,
      className = "",
      children,
      onKeyDown,
      ...divProps
    } = props as AccordionBaseProps & {
      type: AccordionProps["type"];
      value?: unknown;
      defaultValue?: unknown;
      onValueChange?: unknown;
      collapsible?: boolean;
    };

    const toList = (input: string | string[] | null | undefined): string[] =>
      input == null ? [] : Array.isArray(input) ? input : [input];

    const [internal, setInternal] = React.useState<string[]>(() =>
      toList(props.defaultValue as string | string[] | null | undefined),
    );
    const controlled = props.value !== undefined;
    const open = controlled
      ? toList(props.value as string | string[] | null)
      : internal;

    const toggle = (item: string) => {
      let next: string[];
      if (props.type === "single") {
        const collapsible = props.collapsible ?? true;
        if (open.includes(item)) {
          if (!collapsible) return;
          next = [];
        } else {
          next = [item];
        }
        if (!controlled) setInternal(next);
        props.onValueChange?.(next[0] ?? null);
      } else {
        next = open.includes(item)
          ? open.filter((v) => v !== item)
          : [...open, item];
        if (!controlled) setInternal(next);
        props.onValueChange?.(next);
      }
    };

    const context: AccordionContextValue = {
      isOpen: (item) => open.includes(item),
      toggle,
      headingLevel,
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;

      const triggers = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>(
          "[data-accordion-trigger]:not(:disabled)",
        ),
      ).filter(
        (el) => el.closest("[data-accordion-root]") === event.currentTarget,
      );
      const index = triggers.indexOf(
        document.activeElement as HTMLButtonElement,
      );
      // Only act when focus is on one of this accordion's own triggers.
      if (index === -1) return;

      let target: HTMLButtonElement | undefined;
      if (event.key === "Home") target = triggers[0];
      else if (event.key === "End") target = triggers[triggers.length - 1];
      else if (event.key === "ArrowDown")
        target = triggers[(index + 1) % triggers.length];
      else target = triggers[(index - 1 + triggers.length) % triggers.length];

      event.preventDefault();
      target?.focus();
    };

    return (
      <AccordionContext.Provider value={context}>
        <div
          ref={ref}
          data-accordion-root=""
          data-type={type}
          className={[
            "flex",
            "flex-col",
            "[font-family:var(--vde-font-body)]",
            "text-[var(--vde-color-foreground)]",
            className,
          ].join(" ")}
          onKeyDown={handleKeyDown}
          {...divProps}
        >
          {children}
        </div>
      </AccordionContext.Provider>
    );
  },
);
Accordion.displayName = "Accordion";

export interface AccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  disabled?: boolean;
  children: React.ReactNode;
}

/** One section: an `AccordionTrigger` followed by its `AccordionContent`. */
export const AccordionItem = React.forwardRef<
  HTMLDivElement,
  AccordionItemProps
>(({ value, disabled = false, className = "", children, ...props }, ref) => {
  const { isOpen } = useAccordion("AccordionItem");
  const id = React.useId().replace(/:/g, "");
  const open = isOpen(value);
  const item = React.useMemo<ItemContextValue>(
    () => ({
      value,
      open,
      disabled,
      triggerId: `accordion-${id}-trigger`,
      contentId: `accordion-${id}-content`,
    }),
    [value, open, disabled, id],
  );

  return (
    <ItemContext.Provider value={item}>
      <div
        ref={ref}
        data-state={open ? "open" : "closed"}
        className={[
          "border-b",
          "[border-bottom-width:var(--vde-border-width)]",
          "[border-color:var(--vde-color-border)]",
          className,
        ].join(" ")}
        {...props}
      >
        {children}
      </div>
    </ItemContext.Provider>
  );
});
AccordionItem.displayName = "AccordionItem";

export interface AccordionTriggerProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "type"
> {
  children: React.ReactNode;
}

const triggerClasses = [
  "flex",
  "w-full",
  "items-center",
  "justify-between",
  "gap-4",
  "py-4",
  "text-left",
  "cursor-pointer",
  "bg-transparent",
  "font-medium",
  "[font-size:var(--vde-font-size-body)]",
  "[line-height:var(--vde-line-height-ui)]",
  "[letter-spacing:var(--vde-letter-spacing-normal)]",
  "[border-radius:var(--vde-radius-control)]",
  "text-[var(--vde-color-foreground)]",
  "hover:underline",
  "underline-offset-4",
  "focus-visible:[outline:2px_solid_var(--vde-color-ring)]",
  "focus-visible:[outline-offset:2px]",
  "disabled:cursor-not-allowed",
  "disabled:opacity-50",
  "disabled:no-underline",
].join(" ");

const chevronClasses = [
  "h-4",
  "w-4",
  "shrink-0",
  "text-[var(--vde-color-muted-foreground)]",
  "transition-transform",
  "[transition-duration:var(--vde-motion-duration-normal)]",
  "[transition-timing-function:var(--vde-motion-easing-standard)]",
  "motion-reduce:transition-none",
].join(" ");

/** The button that opens and closes a section, wrapped in a heading. */
export const AccordionTrigger = React.forwardRef<
  HTMLButtonElement,
  AccordionTriggerProps
>(({ className = "", onClick, children, ...props }, ref) => {
  const { toggle, headingLevel } = useAccordion("AccordionTrigger");
  const { value, open, disabled, triggerId, contentId } =
    useItem("AccordionTrigger");
  const Heading = `h${headingLevel}` as "h3";

  return (
    <Heading className="m-0 [font-size:inherit] [font-weight:inherit]">
      <button
        ref={ref}
        type="button"
        id={triggerId}
        aria-expanded={open}
        aria-controls={contentId}
        disabled={disabled}
        data-accordion-trigger=""
        data-state={open ? "open" : "closed"}
        className={[triggerClasses, className].join(" ")}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) toggle(value);
        }}
        {...props}
      >
        {children}
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className={[chevronClasses, open ? "rotate-180" : ""].join(" ")}
        >
          <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </Heading>
  );
});
AccordionTrigger.displayName = "AccordionTrigger";

export type AccordionContentProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * The panel of one section. It stays in the DOM while closed, hidden with
 * the `hidden` attribute, so the trigger's `aria-controls` always points at
 * something and find-in-page can reach it once opened.
 */
export const AccordionContent = React.forwardRef<
  HTMLDivElement,
  AccordionContentProps
>(({ className = "", children, ...props }, ref) => {
  const { open, triggerId, contentId } = useItem("AccordionContent");

  return (
    <div
      ref={ref}
      role="region"
      id={contentId}
      aria-labelledby={triggerId}
      hidden={!open}
      data-state={open ? "open" : "closed"}
      className={[
        "pb-4",
        "[font-size:var(--vde-font-size-body)]",
        "[line-height:var(--vde-line-height-normal)]",
        "text-[var(--vde-color-muted-foreground)]",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </div>
  );
});
AccordionContent.displayName = "AccordionContent";
