/*
 * How far each component can be relied on. One entry per component family
 * (a file under components/, charts/, sections/ or pages/), keyed by its main
 * export. status.test.ts fails if a component is added without an entry, and
 * scripts/ci/check-story-status.mjs checks Storybook's tags against it.
 *
 * - ready: tested, keyboard and screen-reader checked, token-only, and its API
 *   only changes in a major version.
 * - experimental: usable, but its API or look may change in a minor version.
 * - deprecated: still works, will be removed in the next major. `note` says
 *   what to use instead.
 */
export type ComponentStatus = "ready" | "experimental" | "deprecated";

export interface ComponentStatusEntry {
  status: ComponentStatus;
  /** Where it lives in the package. */
  group: "core" | "chart" | "showcase" | "section" | "page";
  note?: string;
}

const ready = (
  group: ComponentStatusEntry["group"] = "core",
): ComponentStatusEntry => ({
  status: "ready",
  group,
});
const experimental = (
  group: ComponentStatusEntry["group"],
  note?: string,
): ComponentStatusEntry => ({
  status: "experimental",
  group,
  ...(note ? { note } : {}),
});

export const componentStatus = {
  // Core primitives
  Accordion: ready(),
  Badge: ready(),
  Button: ready(),
  Card: ready(),
  Checkbox: ready(),
  Dialog: ready(),
  DropdownMenu: ready(),
  Field: ready(),
  Input: ready(),
  Label: ready(),
  Layout: ready(),
  Popover: ready(),
  RadioGroup: ready(),
  Select: ready(),
  Switch: ready(),
  Tabs: ready(),
  Textarea: ready(),
  Toast: ready(),
  Tooltip: ready(),

  // Lists, galleries and facts
  FactList: experimental("core"),
  FilterGroup: experimental("core"),
  ImageGallery: experimental("core"),
  LinkCard: experimental("core"),
  LinkList: experimental("core"),
  MotionSafeImage: experimental("core"),

  // Charts
  AreaChart: experimental(
    "chart",
    "Props may change as more chart types land.",
  ),
  BarChart: experimental("chart", "Props may change as more chart types land."),
  Donut: experimental("chart", "Props may change as more chart types land."),
  LineChart: experimental(
    "chart",
    "Props may change as more chart types land.",
  ),

  // Expressive showcase components
  AestheticOrnaments: experimental("showcase"),
  AtmosphereProvider: experimental("showcase"),
  EditorialHeader: experimental("showcase"),
  FeatureTile: experimental("showcase"),
  GalleryStage: experimental("showcase"),
  MediaFrame: experimental("showcase"),
  NavigationOrb: experimental("showcase"),
  SectionShell: experimental("showcase"),
  StatChip: experimental("showcase"),

  // Section and page templates: starting points to copy and edit
  FeatureGridSection: experimental("section"),
  HeroSection: experimental("section"),
  MetricStripSection: experimental("section"),
  MarketingLandingPage: experimental("page"),
  ProductShowcasePage: experimental("page"),
} satisfies Record<string, ComponentStatusEntry>;

export type StatusTrackedComponent = keyof typeof componentStatus;

export function getComponentStatus(
  name: string,
): ComponentStatusEntry | undefined {
  return (componentStatus as Record<string, ComponentStatusEntry>)[name];
}
