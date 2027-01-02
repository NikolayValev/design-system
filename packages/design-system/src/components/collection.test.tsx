// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import React from "react";
import {
  act,
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";
import { utilities } from "../styles/tailwind-v4-test-utils";
import { FactList } from "./FactList";
import { FilterGroup } from "./FilterGroup";
import { ImageGallery } from "./ImageGallery";
import { LinkCard } from "./LinkCard";
import { LinkList, LinkListItem } from "./LinkList";
import { MotionSafeImage } from "./MotionSafeImage";
import { useQueryParam } from "./use-query-param";

afterEach(cleanup);

const images = [
  { src: "/one.png", alt: "The board" },
  { src: "/two.gif", still: "/two.png", alt: "A run in progress" },
  { src: "/three.png", alt: "The settings" },
];

describe("ImageGallery", () => {
  const openSecond = async () => {
    const user = userEvent.setup();
    render(<ImageGallery label="Agora screenshots" images={images} />);
    const opener = screen.getByRole("button", {
      name: "Enlarge: A run in progress",
    });
    await user.click(opener);
    const viewer = screen.getByRole("dialog", { name: "Agora screenshots" });
    return { user, opener, viewer };
  };

  it("opens the image that was clicked, whole and with its alt text", async () => {
    const { viewer } = await openSecond();
    const image = within(viewer).getByRole("img");
    expect(image.getAttribute("src")).toBe("/two.gif");
    expect(image.getAttribute("alt")).toBe("A run in progress");
  });

  it("steps with the buttons and the arrow keys, round both ends", async () => {
    const { user, viewer } = await openSecond();
    const shown = () => within(viewer).getByRole("img").getAttribute("alt");

    await user.click(
      within(viewer).getByRole("button", { name: "Next image" }),
    );
    expect(shown()).toBe("The settings");
    await user.keyboard("{ArrowRight}");
    expect(shown()).toBe("The board");
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(shown()).toBe("A run in progress");
    expect(within(viewer).getByText("Image 2 of 3")).toBeTruthy();
  });

  it("closes on Escape and gives focus back to the image it came from", async () => {
    const { user, opener } = await openSecond();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(opener);
  });

  it("closes on a click beside the image, not on the image", async () => {
    const { user, viewer } = await openSecond();
    await user.click(within(viewer).getByRole("img"));
    expect(screen.queryByRole("dialog")).not.toBeNull();
    await user.click(
      viewer.querySelector<HTMLElement>('[data-vde-part="backdrop"]')!,
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("has nothing to step through with one image, and renders nothing with none", async () => {
    const user = userEvent.setup();
    const { rerender, container } = render(
      <ImageGallery label="Photos" images={images.slice(0, 1)} />,
    );
    await user.click(screen.getByRole("button"));
    expect(screen.queryByRole("button", { name: "Next image" })).toBeNull();
    await user.keyboard("{Escape}");
    rerender(<ImageGallery label="Photos" images={[]} />);
    expect(container.innerHTML).toBe("");
  });

  // Tailwind v4 orders utilities its own way, so the gallery's padding can lose
  // to the button's. With 24px each side, a 44px button has no room for its icon.
  it("leaves room for the arrow icons in Tailwind v4", async () => {
    const { viewer } = await openSecond();
    for (const name of ["Previous image", "Next image"]) {
      const button = within(viewer).getByRole("button", { name });
      const css = await utilities([...button.classList]);
      const paddings = [
        ...css.matchAll(/^ {2}\S+ \{\s*padding-inline: ([^;]+);/gm),
      ].map((match) => match[1]);
      const winner =
        paddings.find((value) => value.includes("!important")) ??
        paddings[paddings.length - 1];
      expect(winner, paddings.join(", ")).toMatch(
        /^(0|calc\(var\(--spacing\) \* 0\))( !important)?$/,
      );
    }
  });

  it("takes its words from the app", async () => {
    const user = userEvent.setup();
    render(
      <ImageGallery
        label="Снимки"
        images={images}
        labels={{ enlarge: "Увеличи", close: "Затвори" }}
      />,
    );
    await user.click(
      screen.getByRole("button", { name: "Увеличи: The board" }),
    );
    expect(screen.getByRole("button", { name: "Затвори" })).toBeTruthy();
  });
});

describe("MotionSafeImage", () => {
  it("offers the still only to people who ask for reduced motion", () => {
    const { container } = render(
      <MotionSafeImage src="/a.gif" still="/a.png" alt="A demo" />,
    );
    const source = container.querySelector("source")!;
    expect(source.getAttribute("media")).toBe(
      "(prefers-reduced-motion: reduce)",
    );
    expect(source.getAttribute("srcset")).toBe("/a.png");
  });

  it("is a plain image without a still", () => {
    const { container } = render(<MotionSafeImage src="/a.png" alt="" />);
    expect(container.querySelector("source")).toBeNull();
  });
});

describe("LinkCard and LinkList", () => {
  it("name the link by its heading alone", () => {
    render(
      <LinkCard
        href="/agora"
        heading="Agora"
        headingAs="h2"
        description="Turns a ticket into a pull request."
        badge="Active"
        meta="App"
      />,
    );
    expect(
      screen.getByRole("link", { name: "Agora" }).getAttribute("href"),
    ).toBe("/agora");
    expect(
      screen.getByRole("heading", { level: 2, name: "Agora" }),
    ).toBeTruthy();
  });

  it("render through a router's link component", () => {
    const RouterLink = ({
      href,
      ...props
    }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a href={`/base${href}`} {...props} />
    );
    render(<LinkCard linkAs={RouterLink} href="/agora" heading="Agora" />);
    expect(screen.getByRole("link").getAttribute("href")).toBe("/base/agora");
  });

  it("keep a row's own button working beside the row link", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(
      <LinkList aria-label="Projects">
        <LinkListItem
          href="#agora"
          heading="Agora"
          action={<Button onClick={onOpen}>Open</Button>}
        />
        <LinkListItem href="#cultivator" heading="The Cultivator" />
      </LinkList>,
    );
    expect(
      within(screen.getByRole("list", { name: "Projects" })).getAllByRole(
        "listitem",
      ),
    ).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(onOpen).toHaveBeenCalledOnce();
    expect(window.location.hash).toBe("");
  });
});

describe("FactList", () => {
  it("pairs each label with its value in a dl", () => {
    render(<FactList facts={[{ label: "Role", value: "Design and code" }]} />);
    expect(screen.getByRole("term").textContent).toBe("Role");
    expect(screen.getByRole("definition").textContent).toBe("Design and code");
  });
});

describe("FilterGroup with useQueryParam", () => {
  beforeEach(() => window.history.replaceState(null, "", "/work?page=2#list"));

  function Filter() {
    const [type, setType] = useQueryParam("type");
    return (
      <FilterGroup
        label="Filter projects"
        options={[
          { value: "all", label: "All" },
          { value: "games", label: "Games" },
        ]}
        value={type ?? "all"}
        onValueChange={(next) => setType(next === "all" ? null : next)}
      />
    );
  }

  const pressed = () =>
    screen
      .getAllByRole("button")
      .filter((button) => button.getAttribute("aria-pressed") === "true")
      .map((button) => button.textContent);

  it("keeps the choice in the address and leaves the rest of it alone", async () => {
    const user = userEvent.setup();
    const entries = window.history.length;
    render(<Filter />);
    expect(screen.getByRole("group", { name: "Filter projects" })).toBeTruthy();
    expect(pressed()).toEqual(["All"]);

    await user.click(screen.getByRole("button", { name: "Games" }));
    expect(pressed()).toEqual(["Games"]);
    expect(window.location.search).toBe("?page=2&type=games");
    expect(window.location.hash).toBe("#list");
    expect(window.history.length).toBe(entries);

    await user.click(screen.getByRole("button", { name: "All" }));
    expect(window.location.search).toBe("?page=2");
  });

  it("starts from a shared link and follows Back and Forward", () => {
    window.history.replaceState(null, "", "/work?type=games");
    render(<Filter />);
    expect(pressed()).toEqual(["Games"]);
    act(() => {
      window.history.replaceState(null, "", "/work");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(pressed()).toEqual(["All"]);
  });

  it("renders on a server, where there is no address yet", () => {
    window.history.replaceState(null, "", "/work?type=games");
    expect(renderToString(<Filter />)).toMatch(/aria-pressed="true"[^>]*>All/);
  });
});
