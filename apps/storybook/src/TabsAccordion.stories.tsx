import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "@storybook/test";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@nikolayvalev/design-system";

/**
 * Tabs and Accordion, hand-built to the WAI-ARIA patterns. The play
 * functions walk the keyboard paths in a real browser: the arrow keys,
 * Home and End, and Tab from the tab list into its panel.
 */
const body =
  "[font-size:var(--vde-font-size-body)] [line-height:var(--vde-line-height-normal)]";

function BookPage({
  orientation = "horizontal",
}: {
  orientation?: "horizontal" | "vertical";
}): JSX.Element {
  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle>The Unbearable Lightness of Being</CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        <Tabs defaultValue="overview" orientation={orientation}>
          <TabsList aria-label="About this book">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="notes">Your notes</TabsTrigger>
            <TabsTrigger value="quotes">Quotes</TabsTrigger>
            <TabsTrigger value="club" disabled>
              Club discussion
            </TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <p className={body}>
              Four people in Prague in 1968, and the question of whether a life
              lived once can weigh anything at all.
            </p>
          </TabsContent>
          <TabsContent value="notes">
            <p className={body}>
              Chapter three reads better the second time. Ask the club about
              Sabina.
            </p>
          </TabsContent>
          <TabsContent value="quotes">
            <p className={body}>
              Three quotes saved, the latest from page 112.
            </p>
          </TabsContent>
        </Tabs>

        <section aria-labelledby="book-faq">
          <h2
            id="book-faq"
            className="mb-2 font-medium [font-size:var(--vde-font-size-title)] [line-height:var(--vde-line-height-tight)]"
          >
            Reading in Shelf
          </h2>
          <Accordion type="single" defaultValue="sync" headingLevel={3}>
            <AccordionItem value="sync">
              <AccordionTrigger>
                Does my place sync across devices?
              </AccordionTrigger>
              <AccordionContent>
                Yes. Your page and notes follow you within a few seconds.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="export">
              <AccordionTrigger>Can I export my notes?</AccordionTrigger>
              <AccordionContent>
                As Markdown or plain text, from the book's menu.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="share">
              <AccordionTrigger>Who can see my quotes?</AccordionTrigger>
              <AccordionContent>
                Only you, unless you share a list with your club.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>
      </CardContent>
    </Card>
  );
}

const meta = {
  title: "Components/Tabs and Accordion",
  tags: ["ready"],
  component: BookPage,
  parameters: { layout: "padded" },
} satisfies Meta<typeof BookPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const overview = canvas.getByRole("tab", { name: "Overview" });
    const notes = canvas.getByRole("tab", { name: "Your notes" });
    const quotes = canvas.getByRole("tab", { name: "Quotes" });

    // The tab list is one Tab stop; arrows select, the disabled tab is skipped.
    overview.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(notes).toHaveFocus();
    await expect(notes).toHaveAttribute("aria-selected", "true");
    await expect(
      canvas.getByRole("tabpanel", { name: "Your notes" }),
    ).toBeVisible();
    await userEvent.keyboard("{End}");
    await expect(quotes).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(overview).toHaveFocus();
    await userEvent.tab();
    await expect(
      canvas.getByRole("tabpanel", { name: "Overview" }),
    ).toHaveFocus();

    // Accordion: one section open at a time, arrows move between triggers.
    const sync = canvas.getByRole("button", {
      name: "Does my place sync across devices?",
    });
    const exportNotes = canvas.getByRole("button", {
      name: "Can I export my notes?",
    });
    await userEvent.click(exportNotes);
    await expect(exportNotes).toHaveAttribute("aria-expanded", "true");
    await expect(sync).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{ArrowUp}");
    await expect(sync).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(sync).toHaveAttribute("aria-expanded", "true");
    await expect(
      canvas.getByRole("region", {
        name: "Does my place sync across devices?",
      }),
    ).toBeVisible();

    // Leave the page as it started, so the visual baseline shows the default state.
    (document.activeElement as HTMLElement | null)?.blur();
  },
};

export const Vertical: Story = {
  args: { orientation: "vertical" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const overview = canvas.getByRole("tab", { name: "Overview" });
    await expect(canvas.getByRole("tablist")).toHaveAttribute(
      "aria-orientation",
      "vertical",
    );
    overview.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("tab", { name: "Your notes" })).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(overview).toHaveFocus();
    overview.blur();
  },
};
