import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import NotFound from "../not-found";

describe("the 404 page", () => {
  it("says what happened and offers the way back", () => {
    render(<NotFound />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /went out with the bins/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to the street" }),
    ).toHaveAttribute("href", "/");
  });
});
