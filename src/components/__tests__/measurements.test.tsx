import { fireEvent, render, screen, waitFor } from "@/test/utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Measurements, labelFor } from "../measurements";

const box = { left: 10, top: 20, width: 300.4, height: 99.6 } as DOMRect;

describe("the measurements", () => {
  afterEach(() => vi.restoreAllMocks());

  it("labels text with its token and size, and a picture with its size", () => {
    const style = { fontSize: "111.6px", lineHeight: "102.7px" };
    expect(labelFor("font-display", box, style)).toBe("font-display 112/103");
    expect(labelFor("box", box, style)).toBe("300 × 100");
  });

  it("marks what is marked in the page, and only while it is on", async () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
      box,
    );
    render(
      <>
        <div data-measure="box" />
        <Measurements />
      </>,
    );
    const button = screen.getByRole("button", {
      name: "Show the measurements",
    });
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByText("300 × 100")).toBeNull();

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    const mark = await screen.findByText("300 × 100");
    // Decoration over the page: never read out, never in the way of a click.
    expect(mark.closest("[aria-hidden='true']")).toHaveClass(
      "pointer-events-none",
    );

    fireEvent.click(button);
    await waitFor(() => expect(screen.queryByText("300 × 100")).toBeNull());
  });

  it("leaves out what is not laid out", async () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      ...box,
      width: 0,
    });
    const { baseElement } = render(
      <>
        <div data-measure="box" />
        <Measurements />
      </>,
    );
    fireEvent.click(screen.getByRole("button"));
    await new Promise((done) => requestAnimationFrame(done));
    expect(baseElement.querySelector("[data-marks]")?.children).toHaveLength(0);
  });
});
