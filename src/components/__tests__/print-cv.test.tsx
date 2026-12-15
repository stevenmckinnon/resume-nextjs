import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DATA } from "@/data/resume";
import { PrintCv } from "../print-cv";

// The download, `public/cv.pdf`, is this document printed, so what it says is
// what the CV says.
describe("PrintCv", () => {
  it("heads each role with its title, company and dates, in the data's order", () => {
    render(<PrintCv />);
    const heads = screen
      .getAllByRole("heading", { level: 3 })
      .map((node) => node.textContent);
    expect(heads.slice(0, DATA.work.length)).toEqual(
      DATA.work.map(
        (role) =>
          `${role.title}, ${role.company} · ${role.start} to ${role.end ?? "present"}`,
      ),
    );
  });

  it("gives the email address and the short address as links, and no phone number", () => {
    const { container } = render(<PrintCv />);
    expect(
      screen.getByRole("link", { name: DATA.contact.email }),
    ).toHaveAttribute("href", `mailto:${DATA.contact.email}`);
    expect(screen.getByRole("link", { name: "steve.mn" })).toHaveAttribute(
      "href",
      DATA.shortUrl,
    );
    expect(container.textContent).not.toMatch(/\+44|\b07\d{9}\b/);
  });

  it("has no em-dash anywhere", () => {
    const { container } = render(<PrintCv />);
    expect(container.textContent).not.toContain("\u2014");
  });
});
