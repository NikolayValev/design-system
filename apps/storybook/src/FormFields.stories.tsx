import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "@storybook/test";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Label,
  Radio,
  RadioGroup,
  Switch,
  Textarea,
} from "@nikolayvalev/design-system";

/**
 * Form fields: Field wires a label, hint and error to one control; RadioGroup
 * is a fieldset of native radios; Switch is a button with role="switch".
 * The play functions walk the keyboard paths in a real browser.
 */
function AccountSettings({ withErrors = false }: { withErrors?: boolean }): JSX.Element {
  return (
    <Card className="mx-auto max-w-xl">
      <CardHeader>
        <CardTitle>Account settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Field
          label="Display name"
          hint="Shown on your public profile."
          error={withErrors ? "Enter a display name." : undefined}
          required
        >
          <Input defaultValue={withErrors ? "" : "Maya Ilieva"} autoComplete="nickname" />
        </Field>

        <Field label="Bio" hint="A sentence or two. Plain text only.">
          <Textarea rows={3} defaultValue="Reads slowly, on purpose." />
        </Field>

        <RadioGroup
          legend="Plan"
          hint="You can change this at any time."
          defaultValue={withErrors ? undefined : "free"}
          error={withErrors ? "Pick a plan." : undefined}
        >
          <Radio value="free" label="Free" description="Up to 50 books." />
          <Radio value="reader" label="Reader" description="Unlimited books, $4 a month." />
          <Radio value="club" label="Book club" description="Shared lists for up to 20 people." />
        </RadioGroup>

        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <Label htmlFor="settings-digest">Weekly digest</Label>
            <p
              id="settings-digest-hint"
              className="[font-size:var(--vde-font-size-ui)] [color:var(--vde-color-muted-foreground)]"
            >
              A short email every Monday with what you read.
            </p>
          </div>
          <Switch
            id="settings-digest"
            aria-describedby="settings-digest-hint"
            defaultChecked
          />
        </div>

        <Button className="w-full">Save settings</Button>
      </CardContent>
    </Card>
  );
}

const meta = {
  title: "Components/Form Fields",
  tags: ["ready"],
  component: AccountSettings,
  parameters: {
    storyCaption:
      "Field, RadioGroup and Switch. Labels, hints and errors are wired with aria-describedby, not by hand.",
  },
} satisfies Meta<typeof AccountSettings>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Arrow keys move the selection inside the radio group.
    const free = canvas.getByRole("radio", { name: "Free" });
    free.focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("radio", { name: "Reader" })).toBeChecked();
    await userEvent.keyboard("{ArrowDown}");
    await expect(canvas.getByRole("radio", { name: "Book club" })).toBeChecked();

    // Tab leaves the group in one step, onto the switch.
    await userEvent.tab();
    const digest = canvas.getByRole("switch", { name: "Weekly digest" });
    await expect(digest).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(digest).toHaveAttribute("aria-checked", "false");
    await userEvent.keyboard("{Enter}");
    await expect(digest).toHaveAttribute("aria-checked", "true");

    // Put the radios back so the screenshot shows the default state.
    await userEvent.click(free);
  },
};

export const WithErrors: Story = {
  args: { withErrors: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = canvas.getByRole("textbox", { name: /Display name/ });
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toHaveAccessibleDescription(
      "Shown on your public profile. Enter a display name.",
    );
    await expect(canvas.getByRole("group", { name: "Plan" })).toHaveAccessibleDescription(
      "You can change this at any time. Pick a plan.",
    );
  },
};
