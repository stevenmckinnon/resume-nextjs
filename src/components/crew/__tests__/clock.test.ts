import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TICKS_PER_SECOND, currentTick, onTick } from "../clock";

describe("the crew's clock", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("ticks eight times a second for everyone listening, and stops when nobody is", () => {
    const first = vi.fn();
    const second = vi.fn();
    const began = currentTick();
    const stopFirst = onTick(first);
    const stopSecond = onTick(second);

    vi.advanceTimersByTime(1000);
    expect(first).toHaveBeenCalledTimes(TICKS_PER_SECOND);
    expect(second).toHaveBeenCalledTimes(TICKS_PER_SECOND);
    expect(currentTick()).toBe(began + TICKS_PER_SECOND);

    stopFirst();
    vi.advanceTimersByTime(500);
    expect(first).toHaveBeenCalledTimes(TICKS_PER_SECOND);
    expect(second).toHaveBeenCalledTimes(TICKS_PER_SECOND + 4);

    stopSecond();
    vi.advanceTimersByTime(1000);
    expect(currentTick()).toBe(began + TICKS_PER_SECOND + 4);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("does not tick for someone who asked for less motion", () => {
    const original = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    const listener = vi.fn();
    const stop = onTick(listener);
    vi.advanceTimersByTime(1000);
    expect(listener).not.toHaveBeenCalled();
    stop();
    window.matchMedia = original;
  });
});
