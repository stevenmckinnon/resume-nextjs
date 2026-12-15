import { SiteFooter } from "@/components/site-footer";
import { render, screen, within } from "@/test/utils";
import { describe, expect, it } from "vitest";
import { MCP_ADDRESS, Made, SOURCE } from "../made";

describe("How this page is made", () => {
  it("has its id and four rows, each a label and a sentence", () => {
    const { container } = render(<Made />);
    expect(container.querySelector("#made")).not.toBeNull();
    expect(
      screen.getByRole("heading", { name: "How this page is made." }),
    ).toBeInTheDocument();
    const labels = Array.from(container.querySelectorAll("dt")).map(
      (dt) => dt.textContent,
    );
    expect(labels).toEqual(["Sprites", "Layout", "MCP", "Source"]);
  });

  it("gives the MCP address to copy and links the source", () => {
    render(<Made />);
    expect(MCP_ADDRESS).toBe("https://stevemckinnon.co.uk/mcp");
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === "CODE" && element.textContent === MCP_ADDRESS,
      ).tagName,
    ).toBe("CODE");
    expect(
      screen.getByRole("button", { name: `Copy the command: ${MCP_ADDRESS}` }),
    ).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "on GitHub" });
    expect(link).toHaveAttribute("href", SOURCE);
    expect(SOURCE).toBe("https://github.com/stevenmckinnon/resume-nextjs");
  });

  it("says what the layout test really does", () => {
    render(<Made />);
    expect(
      screen.getByText(/270 widths, every 7px from 320px/),
    ).toBeInTheDocument();
  });
});

describe("the footer's sign-off", () => {
  it("is stamped with the day the site was built, in en-GB", () => {
    const { container } = render(<SiteFooter />);
    const time = container.querySelector("time");
    expect(time).not.toBeNull();
    const stamp = time!.closest("p")!;
    expect(within(stamp).getByText(/^Signed off/)).toBeInTheDocument();
    expect(time!.textContent).toMatch(/^\d{1,2} [A-Z][a-z]{2,3} \d{4}$/);
    expect(time!.getAttribute("dateTime")).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("does not say twice what the made block says", () => {
    render(<SiteFooter />);
    expect(screen.queryByText(/MCP server/)).toBeNull();
  });
});
