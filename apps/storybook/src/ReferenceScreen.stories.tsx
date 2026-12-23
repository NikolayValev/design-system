import type { Meta, StoryObj } from "@storybook/react";
import {
  Badge,
  BarChart,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
  Label,
} from "@nikolayvalev/design-system";

/*
 * One realistic screen, built only from the library's components and
 * `--vde-*` tokens, so the same markup can be shown in every vision. The
 * portal's device showcase is a screenshot of this story at laptop and phone
 * size in each vision (see tests/showcase and the "Update Visual Baselines"
 * workflow), so a change here changes those images too.
 */

const upNext = [
  { title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", tag: "Up next", variant: "secondary" },
  { title: "Piranesi", author: "Susanna Clarke", tag: "Borrowed", variant: "outline" },
  { title: "Braiding Sweetgrass", author: "Robin Wall Kimmerer", tag: "Gift", variant: "default" },
] as const;

const pagesPerMonth = [
  { label: "Jul", value: 820 },
  { label: "Aug", value: 1140 },
  { label: "Sep", value: 960 },
  { label: "Oct", value: 1310 },
  { label: "Nov", value: 1090 },
  { label: "Dec", value: 1520 },
];

const stats = [
  { label: "Books this year", value: "23" },
  { label: "Pages read", value: "6,840" },
  { label: "Day streak", value: "12" },
];

const muted = "[color:var(--vde-color-muted-foreground)]";
const eyebrow = `[font-size:var(--vde-font-size-ui)] uppercase [letter-spacing:var(--vde-letter-spacing-wide)] ${muted}`;

/** A fixed 62%, written as a class because the lint rule bans inline styles. */
function ReadingProgress({ value }: { value: 62 }): JSX.Element {
  return (
    <div
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="h-2 w-full overflow-hidden [border-radius:var(--vde-radius-pill)] [background:var(--vde-color-muted)]"
    >
      <div
        className="h-full w-[62%] [border-radius:var(--vde-radius-pill)] [background:var(--vde-color-accent)]"
      />
    </div>
  );
}

function ReferenceScreen(): JSX.Element {
  return (
    <div className="min-h-screen bg-[var(--vde-color-background)] text-[var(--vde-color-foreground)] [font-family:var(--vde-font-body)]">
      <header className="border-b [border-color:var(--vde-color-border)] [background:var(--vde-color-surface)] [color:var(--vde-color-surface-foreground)]">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3 md:px-8">
          <p className="text-xl font-semibold [font-family:var(--vde-font-display)]">
            Shelf
          </p>
          <nav aria-label="Main" className="hidden gap-1 md:flex">
            <Button variant="ghost" size="sm" aria-current="page">
              Library
            </Button>
            <Button variant="ghost" size="sm">
              Stats
            </Button>
            <Button variant="ghost" size="sm">
              Lists
            </Button>
          </nav>
          <div className="ml-auto hidden w-64 lg:block">
            <Label htmlFor="shelf-search" className="sr-only">
              Search your library
            </Label>
            <Input id="shelf-search" placeholder="Search your library" />
          </div>
          <Button size="sm" className="ml-auto lg:ml-0">
            Add book
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-6 md:px-8 md:py-10">
        <section className="space-y-2">
          <h1 className="text-3xl [font-family:var(--vde-font-display)] [letter-spacing:var(--vde-letter-spacing-tight)] md:text-4xl">
            Good evening, Maya
          </h1>
          <p className={`text-base ${muted}`}>
            You are four books ahead of your goal for the year.
          </p>
        </section>

        {/* Card titles are h3, so the sections under the page's h1 need an h2. */}
        <h2 className="sr-only">Your reading this year</h2>
        <ul className="grid grid-cols-3 gap-3 md:gap-4">
          {stats.map((stat) => (
            <li
              key={stat.label}
              className="list-none border p-3 md:p-5 [border-color:var(--vde-color-border)] [border-width:var(--vde-border-width)] [border-radius:var(--vde-radius-surface)] [background:var(--vde-color-surface)] [color:var(--vde-color-surface-foreground)]"
            >
              <p className="text-2xl font-semibold tabular-nums [font-family:var(--vde-font-display)] md:text-3xl">
                {stat.value}
              </p>
              <p className={`mt-1 [font-size:var(--vde-font-size-ui)] ${muted}`}>
                {stat.label}
              </p>
            </li>
          ))}
        </ul>

        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <p className={eyebrow}>Currently reading</p>
                <CardTitle>The Dispossessed</CardTitle>
                <p className={`text-sm ${muted}`}>Ursula K. Le Guin</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <ReadingProgress value={62} />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className={`text-sm tabular-nums ${muted}`}>
                    Page 212 of 340, about 2 hours left
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      Log pages
                    </Button>
                    <Button size="sm">Finish</Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Up next</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y [border-color:var(--vde-color-border)]">
                  {upNext.map((book) => (
                    <li
                      key={book.title}
                      className="flex items-center justify-between gap-3 py-3 [border-color:var(--vde-color-border)]"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{book.title}</p>
                        <p className={`truncate text-sm ${muted}`}>
                          {book.author}
                        </p>
                      </div>
                      <Badge variant={book.variant}>{book.tag}</Badge>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Pages per month</CardTitle>
              </CardHeader>
              <CardContent>
                <BarChart
                  data={pagesPerMonth}
                  title="Pages read per month, July to December"
                  colorIndex={1}
                  width={360}
                  height={180}
                  className="h-auto w-full"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Add a book</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="shelf-title">Title</Label>
                  <Input id="shelf-title" placeholder="Book title" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="shelf-author">Author</Label>
                  <Input id="shelf-author" placeholder="Author" />
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="shelf-next" defaultChecked />
                  <Label htmlFor="shelf-next">Put it in Up next</Label>
                </div>
                <Button className="w-full">Save book</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

const meta = {
  title: "Showcase/Reference screen",
  // A composed screen, not a component, so it carries no status of its own.
  tags: ["example"],
  component: ReferenceScreen,
  parameters: {
    vdeFrame: "edge",
    docs: {
      description: {
        component:
          "A small reading app built only from the library's components and tokens. Switch the vision in the toolbar to see the same markup in each identity.",
      },
    },
  },
} satisfies Meta<typeof ReferenceScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
