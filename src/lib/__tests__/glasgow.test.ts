import { describe, expect, it } from "vitest";
import { crabGreeting, glasgowNow, greeting, sceneFor } from "../glasgow";

describe("glasgowNow", () => {
  it("reads Glasgow's clock, not the visitor's or UTC", () => {
    // Midsummer, when Glasgow is an hour ahead of UTC.
    expect(glasgowNow(new Date("2026-06-15T08:30:00Z"))).toEqual({
      day: "Monday",
      hour: 9,
    });
    // Midwinter, when it is not.
    expect(glasgowNow(new Date("2026-12-14T08:30:00Z"))).toEqual({
      day: "Monday",
      hour: 8,
    });
  });

  it("rolls the day over at Glasgow's midnight", () => {
    expect(glasgowNow(new Date("2026-06-14T23:30:00Z"))).toEqual({
      day: "Monday",
      hour: 0,
    });
  });
});

describe("sceneFor", () => {
  it("puts Steve at the desk in weekday office hours", () => {
    expect(sceneFor({ day: "Tuesday", hour: 9 })).toEqual({
      sky: "day",
      job: "desk",
      asleep: false,
    });
    expect(sceneFor({ day: "Tuesday", hour: 17 })).toEqual({
      sky: "day",
      job: "desk",
      asleep: false,
    });
  });

  it("puts him behind the camera in the evening and at the weekend", () => {
    expect(sceneFor({ day: "Tuesday", hour: 19 })).toEqual({
      sky: "night",
      job: "camera",
      asleep: false,
    });
    expect(sceneFor({ day: "Saturday", hour: 11 })).toEqual({
      sky: "day",
      job: "camera",
      asleep: false,
    });
  });

  it("puts him to bed in the small hours", () => {
    expect(sceneFor({ day: "Wednesday", hour: 23 }).asleep).toBe(true);
    expect(sceneFor({ day: "Wednesday", hour: 5 }).asleep).toBe(true);
    expect(sceneFor({ day: "Wednesday", hour: 6 }).asleep).toBe(false);
  });
});

describe("greeting", () => {
  it("names the day and what he is doing", () => {
    expect(greeting({ day: "Tuesday", hour: 14 })).toBe(
      "It's Tuesday afternoon in Glasgow, so I'm at the day job. Have a look round.",
    );
    expect(greeting({ day: "Saturday", hour: 10 })).toMatch(
      /Saturday morning.*behind a camera/,
    );
    expect(greeting({ day: "Thursday", hour: 7 })).toMatch(/early on Thursday/);
    expect(greeting({ day: "Thursday", hour: 20 })).toMatch(/Thursday evening/);
    expect(greeting({ day: "Thursday", hour: 2 })).toMatch(/asleep/);
  });

  it("never says he is at the day job at the weekend", () => {
    for (let hour = 0; hour < 24; hour++) {
      expect(greeting({ day: "Sunday", hour })).not.toMatch(/day job/);
    }
  });
});

describe("crabGreeting", () => {
  it("has a line for every hour", () => {
    expect(crabGreeting({ day: "Monday", hour: 8 })).toMatch(/^Morning/);
    expect(crabGreeting({ day: "Monday", hour: 15 })).toMatch(/^Afternoon/);
    expect(crabGreeting({ day: "Monday", hour: 21 })).toMatch(/^Evening/);
    expect(crabGreeting({ day: "Monday", hour: 3 })).toMatch(/^Night shift/);
  });
});
