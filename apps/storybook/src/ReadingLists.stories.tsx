import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "@storybook/test";
import {
  Badge,
  Button,
  FilterGroup,
  LinkCard,
  LinkList,
  LinkListItem,
  useQueryParam,
} from "@nikolayvalev/design-system";
import { placeholder } from "./docs/placeholder";

/**
 * An index page put together from the library: `FilterGroup` and
 * `useQueryParam` over a grid of `LinkCard`s, and the same entries as a
 * `LinkList`. The filter sits in the address, so a filtered list survives a
 * refresh and can be sent to someone.
 */
const lists = [
  {
    id: "summer",
    heading: "Summer reading",
    kind: "club",
    description: "Fourteen books, picked by vote. Three finished.",
    meta: "Club · 14 books",
    active: true,
    picture: placeholder("Summer reading", 1280, 800),
  },
  {
    id: "lighthouses",
    heading: "Lighthouses",
    kind: "own",
    description: "Novels and histories with a lamp room in them.",
    meta: "Own · 6 books",
    picture: placeholder("Lighthouses", 1280, 2200),
  },
  {
    id: "long",
    heading: "Books I keep meaning to finish and never quite do",
    kind: "own",
    description: "Started, put down, moved house with.",
    meta: "Own · 31 books",
    picture: placeholder("Unfinished", 900, 900),
  },
];

const filters = [
  { value: "all", label: "All" },
  { value: "club", label: "Club" },
  { value: "own", label: "My own" },
];

function useLists() {
  const [kind, setKind] = useQueryParam("kind");
  const current = filters.some((filter) => filter.value === kind)
    ? (kind as string)
    : "all";
  return {
    visible: lists.filter((list) => current === "all" || list.kind === current),
    filter: (
      <FilterGroup
        label="Filter lists"
        options={filters}
        value={current}
        onValueChange={(next) => setKind(next === "all" ? null : next)}
      />
    ),
  };
}

function CardGrid(): JSX.Element {
  const { visible, filter } = useLists();
  return (
    <div className="grid gap-8">
      {filter}
      <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((list) => (
          <li key={list.id}>
            <LinkCard
              href={`#${list.id}`}
              heading={list.heading}
              description={list.description}
              badge={list.active ? <Badge>Reading</Badge> : undefined}
              media={<img src={list.picture} alt="" />}
              meta={list.meta}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

const meta = {
  title: "Showcase/Reading lists",
  // A composed screen, not a component, so it carries no status of its own.
  tags: ["example"],
  component: CardGrid,
} satisfies Meta<typeof CardGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Cards: Story = {};

export const List: Story = {
  render: () => (
    <LinkList aria-label="Reading lists">
      {lists.map((list) => (
        <LinkListItem
          key={list.id}
          href={`#${list.id}`}
          heading={list.heading}
          description={list.description}
          badge={list.active ? <Badge>Reading</Badge> : undefined}
          meta={list.kind === "club" ? "Club" : "Own"}
          action={
            <Button variant="outline" aria-label={`Share ${list.heading}`}>
              Share
            </Button>
          }
        />
      ))}
    </LinkList>
  ),
};

/** The same rows in a narrow column: they stack, whatever the screen's width. */
export const ListInANarrowColumn: Story = {
  render: (args, context) => (
    <div className="max-w-sm">{List.render?.(args, context)}</div>
  ),
};

export const FilterKeepsItsPlace: Story = {
  tags: ["skip-visual"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Club" });
    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getAllByRole("listitem")).toHaveLength(1);
    await expect(window.location.search).toContain("kind=club");
    await userEvent.click(canvas.getByRole("button", { name: "All" }));
    await expect(window.location.search).not.toContain("kind=");
  },
};
