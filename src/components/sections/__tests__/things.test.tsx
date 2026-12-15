import { render, screen, within } from "@/test/utils";
import { describe, expect, it } from "vitest";
import { Things, tagFor } from "../things";

describe("Things I made", () => {
  it("names what each thing is, not the line of work", () => {
    expect(tagFor({ platform: "macOS" })).toBe("Mac app");
    expect(tagFor({ platform: "Web" })).toBe("Web app");
    expect(tagFor({ platform: "iPhone · iPad · Apple TV" })).toBe(
      "iPhone, iPad, Apple TV",
    );
  });

  it("leads with Snag, then the others in Steve's order", () => {
    render(<Things />);
    const names = screen
      .getAllByRole("article")
      .map((card) => within(card).getByRole("heading").textContent);
    expect(names).toEqual([
      "Snag",
      "Bin Man",
      "Dashbar",
      "Caley",
      "Marquee TV",
    ]);
  });

  it("puts the standfirst on the card, not the long description", () => {
    render(<Things />);
    const snag = screen.getAllByRole("article")[0];
    expect(within(snag).getByText(/snail in a site hat/)).toBeInTheDocument();
    expect(within(snag).queryByText(/Open source and on Homebrew/)).toBeNull();
  });

  it("keeps the unlisted projects out of Also shipped", () => {
    render(<Things />);
    const rows = screen.getAllByRole("listitem");
    expect(rows.length).toBeLessThanOrEqual(4);
    expect(screen.queryByText("Biosite")).toBeNull();
    expect(screen.queryByText("Photography Portfolio")).toBeNull();
  });
});
