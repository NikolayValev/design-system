import React from "react";

type Orientation = "horizontal" | "vertical";

interface TabsContextValue {
  baseId: string;
  value: string | undefined;
  select: (value: string) => void;
  orientation: Orientation;
  activation: "automatic" | "manual";
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabs(component: string): TabsContextValue {
  const context = React.useContext(TabsContext);
  if (!context) {
    throw new Error(`${component} must be rendered inside Tabs`);
  }
  return context;
}

/** Turns a tab value into a string that is safe inside an id. */
function idPart(value: string): string {
  return value.replace(/[^A-Za-z0-9_-]/g, "-");
}

export interface TabsProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "dir"
> {
  /** The selected tab, for controlled tabs. */
  value?: string;
  /**
   * The tab selected at first, for uncontrolled tabs. Set this or `value`:
   * the selected tab is the one keyboard users reach with Tab.
   */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Which arrow keys move between tabs. Defaults to `horizontal`. */
  orientation?: Orientation;
  /**
   * `automatic` (the default) selects a tab as soon as it gets focus.
   * `manual` moves focus only, and Enter or Space selects. Use `manual`
   * when showing a panel is slow, for example when it loads data.
   */
  activationMode?: "automatic" | "manual";
  children: React.ReactNode;
}

/**
 * Tabs — one panel at a time, picked from a row of tabs. Built to the
 * WAI-ARIA tabs pattern: the tab list is one Tab stop, the arrow keys move
 * between tabs, Home and End jump to the first and last, and each panel is
 * labelled by its tab.
 *
 * @example
 * ```tsx
 * <Tabs defaultValue="overview">
 *   <TabsList aria-label="Book">
 *     <TabsTrigger value="overview">Overview</TabsTrigger>
 *     <TabsTrigger value="notes">Notes</TabsTrigger>
 *   </TabsList>
 *   <TabsContent value="overview">…</TabsContent>
 *   <TabsContent value="notes">…</TabsContent>
 * </Tabs>
 * ```
 */
export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      orientation = "horizontal",
      activationMode = "automatic",
      className = "",
      children,
      ...props
    },
    ref,
  ) => {
    const baseId = `tabs-${React.useId().replace(/:/g, "")}`;
    const [internal, setInternal] = React.useState(defaultValue);
    const current = value ?? internal;
    const currentRef = React.useRef(current);
    currentRef.current = current;

    const select = React.useCallback(
      (next: string) => {
        // Focus and click both select in automatic mode; report the change once.
        if (next === currentRef.current) return;
        currentRef.current = next;
        if (value === undefined) setInternal(next);
        onValueChange?.(next);
      },
      [value, onValueChange],
    );

    const context = React.useMemo<TabsContextValue>(
      () => ({
        baseId,
        value: current,
        select,
        orientation,
        activation: activationMode,
      }),
      [baseId, current, select, orientation, activationMode],
    );

    return (
      <TabsContext.Provider value={context}>
        <div
          ref={ref}
          data-orientation={orientation}
          className={[
            "flex",
            orientation === "vertical" ? "flex-row gap-6" : "flex-col gap-4",
            className,
          ].join(" ")}
          {...props}
        >
          {children}
        </div>
      </TabsContext.Provider>
    );
  },
);
Tabs.displayName = "Tabs";

export type TabsListProps = React.HTMLAttributes<HTMLDivElement>;

const listClasses = [
  "flex",
  "gap-1",
  "[border-color:var(--vde-color-border)]",
  "[font-family:var(--vde-font-body)]",
].join(" ");

/**
 * The row (or column) of tabs. Give it an `aria-label`, or `aria-labelledby`
 * pointing at a visible heading, so screen readers can name the set.
 */
export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  ({ className = "", onKeyDown, children, ...props }, ref) => {
    const { orientation } = useTabs("TabsList");

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;

      const previousKey = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
      const nextKey = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
      if (![previousKey, nextKey, "Home", "End"].includes(event.key)) return;

      const tabs = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>(
          '[role="tab"]:not(:disabled)',
        ),
      );
      if (tabs.length === 0) return;
      const index = tabs.indexOf(document.activeElement as HTMLButtonElement);

      let target: HTMLButtonElement | undefined;
      if (event.key === "Home") target = tabs[0];
      else if (event.key === "End") target = tabs[tabs.length - 1];
      else if (event.key === nextKey) target = tabs[(index + 1) % tabs.length];
      else target = tabs[(index - 1 + tabs.length) % tabs.length];

      event.preventDefault();
      target?.focus();
    };

    return (
      <div
        ref={ref}
        role="tablist"
        aria-orientation={orientation}
        className={[
          listClasses,
          orientation === "vertical"
            ? "flex-col border-r [border-right-width:var(--vde-border-width)] pr-2"
            : "flex-row flex-wrap border-b [border-bottom-width:var(--vde-border-width)]",
          className,
        ].join(" ")}
        onKeyDown={handleKeyDown}
        {...props}
      >
        {children}
      </div>
    );
  },
);
TabsList.displayName = "TabsList";

export interface TabsTriggerProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "value" | "type" | "role"
> {
  value: string;
  children: React.ReactNode;
}

const triggerClasses = [
  "relative",
  "inline-flex",
  "items-center",
  "gap-2",
  "px-3",
  "py-2",
  "cursor-pointer",
  "font-medium",
  "whitespace-nowrap",
  "bg-transparent",
  "[font-size:var(--vde-font-size-ui)]",
  "[line-height:var(--vde-line-height-ui)]",
  "[letter-spacing:var(--vde-letter-spacing-normal)]",
  "[border-radius:var(--vde-radius-control)]",
  "text-[var(--vde-color-muted-foreground)]",
  "transition-[color,background-color]",
  "[transition-duration:var(--vde-motion-duration-fast)]",
  "[transition-timing-function:var(--vde-motion-easing-standard)]",
  "motion-reduce:transition-none",
  "hover:text-[var(--vde-color-foreground)]",
  "hover:[background:var(--vde-color-muted)]",
  "focus-visible:[outline:2px_solid_var(--vde-color-ring)]",
  "focus-visible:[outline-offset:2px]",
  "aria-selected:text-[var(--vde-color-foreground)]",
  "disabled:cursor-not-allowed",
  "disabled:opacity-50",
].join(" ");

/** The marker under (or beside) the selected tab. */
const indicatorClasses = [
  "pointer-events-none",
  "absolute",
  "[background:var(--vde-control-marker)]",
  "[border-radius:var(--vde-radius-pill)]",
].join(" ");

/** One tab. Its `value` matches the `TabsContent` it shows. */
export const TabsTrigger = React.forwardRef<
  HTMLButtonElement,
  TabsTriggerProps
>(
  (
    {
      value,
      className = "",
      disabled,
      onClick,
      onKeyDown,
      onFocus,
      children,
      ...props
    },
    ref,
  ) => {
    const {
      baseId,
      value: current,
      select,
      orientation,
      activation,
    } = useTabs("TabsTrigger");
    const selected = current === value;
    const part = idPart(value);

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        id={`${baseId}-tab-${part}`}
        aria-selected={selected}
        // Unselected panels are not rendered, so only the selected tab points at one.
        aria-controls={selected ? `${baseId}-panel-${part}` : undefined}
        tabIndex={selected ? 0 : -1}
        disabled={disabled}
        data-state={selected ? "active" : "inactive"}
        className={[triggerClasses, className].join(" ")}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) select(value);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          if (activation === "automatic" && !selected && !disabled)
            select(value);
        }}
        onKeyDown={onKeyDown}
        {...props}
      >
        {children}
        {selected ? (
          <span
            aria-hidden="true"
            className={[
              indicatorClasses,
              orientation === "vertical"
                ? "-right-[calc(0.5rem+var(--vde-border-width))] top-1 bottom-1 w-[var(--vde-control-marker-size)]"
                : "-bottom-[var(--vde-border-width)] left-2 right-2 h-[var(--vde-control-marker-size)]",
            ].join(" ")}
          />
        ) : null}
      </button>
    );
  },
);
TabsTrigger.displayName = "TabsTrigger";

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  /** Keep the panel in the DOM, hidden, while another tab is selected. */
  forceMount?: boolean;
  children: React.ReactNode;
}

/**
 * The panel for one tab. It takes a Tab stop of its own, so keyboard users
 * can reach its content straight from the tab list.
 */
export const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ value, forceMount = false, className = "", children, ...props }, ref) => {
    const { baseId, value: current } = useTabs("TabsContent");
    const selected = current === value;
    const part = idPart(value);

    if (!selected && !forceMount) return null;

    return (
      <div
        ref={ref}
        role="tabpanel"
        id={`${baseId}-panel-${part}`}
        aria-labelledby={`${baseId}-tab-${part}`}
        tabIndex={0}
        hidden={!selected}
        data-state={selected ? "active" : "inactive"}
        className={[
          "min-w-0",
          "flex-1",
          "text-[var(--vde-color-foreground)]",
          "[font-family:var(--vde-font-body)]",
          "[line-height:var(--vde-line-height-normal)]",
          "[border-radius:var(--vde-radius-control)]",
          "focus-visible:[outline:2px_solid_var(--vde-color-ring)]",
          "focus-visible:[outline-offset:4px]",
          className,
        ].join(" ")}
        {...props}
      >
        {children}
      </div>
    );
  },
);
TabsContent.displayName = "TabsContent";
