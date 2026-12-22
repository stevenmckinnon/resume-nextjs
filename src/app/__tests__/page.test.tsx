import { DATA } from "@/data/resume";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Page from "../page";

describe("the home page", () => {
  it("has one top heading and the sections under it, in order", () => {
    render(<Page />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
    ).toEqual([
      "The day job",
      "Things I made in my own time",
      "Before this",
      "Evenings and weekends",
      "How this page is made",
    ]);
  });

  it("gives a card to each featured project, the three Mac apps first", () => {
    render(<Page />);
    const cards = screen
      .getAllByRole("article")
      .map((card) => within(card).getByRole("heading").textContent);
    expect(cards).toEqual([
      "Snag",
      "Bin Man",
      "Dashbar",
      "Caley",
      "Marquee TV",
    ]);
  });

  it("keeps a live demo for each of the three Mac apps, with its poster under it", () => {
    render(<Page />);
    for (const project of DATA.projects.filter((each) => each.scene)) {
      expect(
        screen.getByRole("button", {
          name: `Play it again: the ${project.name} demo`,
        }),
      ).toBeInTheDocument();
      expect(screen.getByAltText(project.imageAlt!)).toBeInTheDocument();
    }
  });

  it("offers the install command for the apps that have one", () => {
    render(<Page />);
    for (const project of DATA.projects.filter((each) => each.install)) {
      expect(
        screen.getByText(
          (_, element) =>
            element?.tagName === "CODE" &&
            element.textContent === project.install,
        ),
      ).toBeInTheDocument();
    }
  });

  it("lists everything else that is listed under Also shipped", () => {
    render(<Page />);
    const listed = DATA.projects.filter(
      (each) => !each.featured && each.listed !== false,
    );
    for (const project of listed) {
      expect(
        screen.getByRole("link", { name: project.name }),
      ).toBeInTheDocument();
    }
  });

  it("states every headline figure and every role", () => {
    render(<Page />);
    for (const { value, label } of DATA.highlights) {
      expect(screen.getByText(value)).toBeInTheDocument();
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    for (const role of DATA.work) {
      expect(
        screen.getAllByRole("heading", {
          level: 3,
          // The two are on lines of their own, with a comma between for
          // anyone hearing them.
          name: (name) =>
            name.replace(/,\s*/, ", ") === `${role.title}, ${role.company}`,
        }).length,
      ).toBeGreaterThan(0);
    }
  });
});
