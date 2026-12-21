import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Layout,
  NavigationOrb,
  AA_NORMAL_TEXT,
  getThemeFamily,
  groupThemesByFamily,
  measureVisionContrast,
  useVision,
  visionToCSSVariables,
  visionThemes,
  type ThemeMode,
  type VisionColors,
  type VisionTheme,
} from "@nikolayvalev/design-system";

const PAIR_LABELS: Partial<Record<keyof VisionColors, string>> = {
  foreground: "Text",
  mutedForeground: "Muted text",
  surfaceForeground: "Text",
  accentForeground: "Accent button text",
  secondaryForeground: "Secondary button text",
  dangerForeground: "Danger button text",
};

function pairLabel(
  foreground: keyof VisionColors,
  background: keyof VisionColors,
): string {
  const text = PAIR_LABELS[foreground] ?? foreground;
  if (background === "background") return `${text} on page`;
  if (background === "surface") return `${text} on surface`;
  return text;
}

/** The vision's variables for one mode, as a block a consumer can paste. */
function cssBlock(theme: VisionTheme, mode: ThemeMode): string {
  const lines = Object.entries(visionToCSSVariables(theme, mode)).map(
    ([property, value]) => `  ${property}: ${value};`,
  );
  return `/* ${theme.name}, ${mode} mode */\n:root {\n${lines.join("\n")}\n}\n`;
}

const themeGroups = groupThemesByFamily(visionThemes);

interface PillarFact {
  detail: string;
  title: string;
}

function primaryFont(fontStack: string): string {
  const first = fontStack.split(",")[0] ?? fontStack;
  return first.trim().replace(/"/g, "");
}

/** Facts derived directly from the theme's artistic pillars — no hand-authored copy. */
function pillarFacts(theme: VisionTheme): PillarFact[] {
  const {
    typographyArchitecture,
    surfacePhysics,
    boundaryLogic,
    motionSignature,
  } = theme.artisticPillars;

  return [
    {
      title: "Typography",
      detail: `${primaryFont(typographyArchitecture.fontStack.display)} display · ${primaryFont(
        typographyArchitecture.fontStack.body,
      )} body · spacing ${typographyArchitecture.letterSpacing.normal}.`,
    },
    {
      title: "Motion",
      detail: `${motionSignature.physics} · ${motionSignature.duration.fast}/${motionSignature.duration.normal}/${motionSignature.duration.slow} cadence.`,
    },
    {
      title: "Material",
      detail: `${surfacePhysics.blur} blur · grain ${surfacePhysics.grain} · ${boundaryLogic.borderWeight} borders · ${boundaryLogic.radius.surface}/${boundaryLogic.radius.control} surface/control radius.`,
    },
  ];
}

function ThemeExplorer(): JSX.Element {
  const { activeVision, activeVisionId, setVision, mode, toggleMode } =
    useVision();
  const family = getThemeFamily(activeVision.family);
  const contrast = measureVisionContrast(activeVision).filter(
    (row) => row.mode === mode,
  );
  const css = cssBlock(activeVision, mode);
  const variableCount = Object.keys(
    visionToCSSVariables(activeVision, mode),
  ).length;
  const [copied, setCopied] = useState(false);

  const copyCss = (): void => {
    void navigator.clipboard?.writeText(css).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  };
  const facts = pillarFacts(activeVision);
  const swatches = [
    { label: "Background", value: activeVision.colors[mode].background },
    { label: "Surface", value: activeVision.colors[mode].surface },
    { label: "Accent", value: activeVision.colors[mode].accent },
    { label: "Secondary", value: activeVision.colors[mode].secondary },
    { label: "Chart 1", value: activeVision.colors[mode].chart1 },
    { label: "Chart 2", value: activeVision.colors[mode].chart2 },
  ];

  return (
    <div className="min-h-screen bg-[var(--vde-color-background)] text-[var(--vde-color-foreground)]">
      <div className="mx-auto max-w-7xl space-y-8 p-6 md:p-10">
        <header className="space-y-4 rounded-2xl border p-6 [border-color:var(--vde-color-border)] [background:var(--vde-color-surface)] [color:var(--vde-color-surface-foreground)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <p className="[font-size:var(--vde-font-size-ui)] uppercase [letter-spacing:var(--vde-letter-spacing-wide)] [color:var(--vde-color-muted-foreground)]">
                Theme Explorer
              </p>
              {family ? <Badge variant="outline">{family.name}</Badge> : null}
            </div>
            <button
              type="button"
              aria-label={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
              onClick={toggleMode}
              className="rounded-full border px-3 py-1.5 [font-size:var(--vde-font-size-ui)] transition-all [background:var(--vde-color-surface)] [color:var(--vde-color-surface-foreground)] [border-color:var(--vde-color-border)] hover:[color:var(--vde-color-muted-foreground)]"
            >
              {mode === "light" ? "Light" : "Dark"}
            </button>
          </div>
          <h1 className="text-4xl [font-family:var(--vde-font-display)]">
            {activeVision.name}
          </h1>
          <p className="max-w-[70ch] text-base font-medium">
            {activeVision.tagline}
          </p>
          <p className="max-w-[70ch] text-sm [color:var(--vde-color-muted-foreground)]">
            {activeVision.summary}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {activeVision.mood.map((word) => (
              <span
                key={word}
                className="rounded-full border px-2 py-1 [font-size:var(--vde-font-size-caption)] uppercase [letter-spacing:var(--vde-letter-spacing-wide)] [border-color:var(--vde-color-border)]"
              >
                {word}
              </span>
            ))}
          </div>
          <p className="[font-size:var(--vde-font-size-ui)] uppercase [letter-spacing:var(--vde-letter-spacing-wide)] [color:var(--vde-color-muted-foreground)]">
            Archetype: {activeVision.archetype} · Vision ID: {activeVisionId}
          </p>
          <nav aria-label="Visions" className="space-y-3 pt-2">
            {themeGroups.map((group) => (
              <div
                key={group.family.id}
                className="flex flex-wrap items-center gap-2"
              >
                <p className="w-full [font-size:var(--vde-font-size-caption)] uppercase [letter-spacing:var(--vde-letter-spacing-wide)] [color:var(--vde-color-muted-foreground)] md:w-48">
                  {group.family.name}
                </p>
                {group.themes.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    aria-pressed={activeVisionId === theme.id}
                    onClick={() => setVision(theme.id)}
                    className={`rounded-full border px-3 py-1.5 [font-size:var(--vde-font-size-ui)] [transition-property:background-color,border-color,color] [transition-duration:var(--vde-motion-duration-fast)] focus-visible:[outline:2px_solid_var(--vde-color-ring)] focus-visible:[outline-offset:2px] ${
                      activeVisionId === theme.id
                        ? "[background:var(--vde-color-accent)] [color:var(--vde-color-accent-foreground)] [border-color:var(--vde-color-accent)]"
                        : "[background:var(--vde-color-surface)] [color:var(--vde-color-muted-foreground)] [border-color:var(--vde-color-border)] hover:[color:var(--vde-color-surface-foreground)]"
                    }`}
                  >
                    {theme.name}
                  </button>
                ))}
              </div>
            ))}
          </nav>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <aside className="space-y-4 rounded-2xl border p-6 [border-color:var(--vde-color-border)] [background:var(--vde-color-surface)] [color:var(--vde-color-surface-foreground)]">
            <h2 className="text-sm uppercase [letter-spacing:var(--vde-letter-spacing-wide)] [color:var(--vde-color-muted-foreground)]">
              Best for
            </h2>
            <ul className="space-y-2 text-sm leading-relaxed">
              {activeVision.bestFor.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="[color:var(--vde-color-muted-foreground)]">
                    —
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <h2 className="border-t pt-4 text-sm uppercase [letter-spacing:var(--vde-letter-spacing-wide)] [color:var(--vde-color-muted-foreground)] [border-color:var(--vde-color-border)]">
              Ornaments
            </h2>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={activeVision.ornaments.grain ? "secondary" : "outline"}
              >
                Grain {activeVision.ornaments.grain ? "on" : "off"}
              </Badge>
              <Badge
                variant={activeVision.ornaments.glow ? "secondary" : "outline"}
              >
                Glow {activeVision.ornaments.glow ? "on" : "off"}
              </Badge>
              <Badge
                variant={
                  activeVision.ornaments.texture ? "secondary" : "outline"
                }
              >
                Texture {activeVision.ornaments.texture ? "on" : "off"}
              </Badge>
            </div>
          </aside>

          <aside className="space-y-4 rounded-2xl border p-5 [border-color:var(--vde-color-border)] [background:var(--vde-color-surface)] [color:var(--vde-color-surface-foreground)]">
            <h2 className="text-sm uppercase [letter-spacing:var(--vde-letter-spacing-wide)] [color:var(--vde-color-muted-foreground)]">
              Visual fingerprint
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {swatches.map((swatch) => (
                <div key={swatch.label} className="space-y-1">
                  <div
                    className="h-10 w-full rounded-md border [border-color:var(--vde-color-border)]"
                    style={{ background: swatch.value }}
                  />
                  <p className="[font-size:var(--vde-font-size-caption)] font-medium">
                    {swatch.label}
                  </p>
                  <p className="[font-size:var(--vde-font-size-caption)] [color:var(--vde-color-muted-foreground)]">
                    {swatch.value}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {facts.map((fact) => (
            <article
              key={fact.title}
              className="rounded-2xl border p-5 [border-color:var(--vde-color-border)] [background:var(--vde-color-surface)] [color:var(--vde-color-surface-foreground)]"
            >
              <h2 className="[font-size:var(--vde-font-size-ui)] uppercase [letter-spacing:var(--vde-letter-spacing-wide)] [color:var(--vde-color-muted-foreground)]">
                {fact.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed">{fact.detail}</p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <Layout heading="Component preview" className="mx-0 max-w-none">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Interaction snapshot</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <Button variant="default">Primary</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="outline">Outline</Button>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="explorer-search">Search</Label>
                    <Input
                      id="explorer-search"
                      placeholder={`Search ${activeVision.name}…`}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Navigation rhythm</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative min-h-[200px] rounded-xl border p-4 [border-color:var(--vde-color-border)]">
                    <NavigationOrb
                      className="absolute bottom-3 right-3"
                      defaultOpen
                      floating={false}
                      items={[
                        { id: "overview", label: "Overview" },
                        { id: "tokens", label: "Tokens" },
                        { id: "preview", label: "Preview" },
                      ]}
                      label={`${activeVision.name} navigation`}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </Layout>

          <aside className="space-y-3 rounded-2xl border p-5 [border-color:var(--vde-color-border)] [background:var(--vde-color-surface)] [color:var(--vde-color-surface-foreground)]">
            <h2 className="text-sm uppercase [letter-spacing:var(--vde-letter-spacing-wide)] [color:var(--vde-color-muted-foreground)]">
              Contrast floor
            </h2>
            <p className="[font-size:var(--vde-font-size-ui)] leading-relaxed [color:var(--vde-color-muted-foreground)]">
              Every text pair owes {AA_NORMAL_TEXT}:1 in both modes. The build
              fails if one drops below it.
            </p>
            <ul className="divide-y [border-color:var(--vde-color-border)]">
              {contrast.map((row) => (
                <li
                  key={`${row.foreground}-${row.background}`}
                  className="flex items-center justify-between gap-3 py-2 text-sm [border-color:var(--vde-color-border)]"
                >
                  <span>{pairLabel(row.foreground, row.background)}</span>
                  <span className="tabular-nums">
                    {row.ratio === null ? (
                      <span className="[color:var(--vde-color-muted-foreground)]">
                        Gradient, not measured
                      </span>
                    ) : (
                      <>
                        {row.ratio.toFixed(2)}:1{" "}
                        <Badge variant={row.passes ? "secondary" : "outline"}>
                          {row.passes ? "Pass" : "Fail"}
                        </Badge>
                      </>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </aside>
        </section>

        <section className="space-y-3 rounded-2xl border p-5 [border-color:var(--vde-color-border)] [background:var(--vde-color-surface)] [color:var(--vde-color-surface-foreground)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-sm uppercase [letter-spacing:var(--vde-letter-spacing-wide)] [color:var(--vde-color-muted-foreground)]">
                Use this vision
              </h2>
              <p className="[font-size:var(--vde-font-size-ui)] [color:var(--vde-color-muted-foreground)]">
                {variableCount} CSS variables for {activeVision.name} in{" "}
                {mode} mode, including the shadcn names.
              </p>
            </div>
            <Button variant="outline" onClick={copyCss}>
              {copied ? "Copied" : "Copy CSS"}
            </Button>
          </div>
          <pre
            tabIndex={0}
            aria-label={`CSS variables for ${activeVision.name}`}
            className="max-h-56 overflow-auto rounded-lg border p-4 [font-family:var(--vde-font-mono)] [font-size:var(--vde-font-size-caption)] leading-relaxed [border-color:var(--vde-color-border)] [background:var(--vde-color-background)] [color:var(--vde-color-foreground)]"
          >
            {css}
          </pre>
        </section>
      </div>
    </div>
  );
}

const meta = {
  title: "Themes/Explorer",
  component: ThemeExplorer,
  parameters: {
    vdeFrame: "edge",
    docs: {
      description: {
        component:
          "Pick any of the visions, flip light and dark, and see the same components, the contrast floor for that vision, and the CSS variables to copy into a project. Every field is read straight from the theme model.",
      },
    },
  },
} satisfies Meta<typeof ThemeExplorer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
