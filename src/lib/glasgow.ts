/**
 * What time it is where Steve is, and what he is probably doing. The street at
 * the top of the page reads this: the day job in weekday office hours, the
 * camera in the evenings and at weekends, asleep in the small hours.
 *
 * It is Glasgow's clock, not the visitor's, so someone reading in Sydney over
 * breakfast is told it is night there.
 */

export type GlasgowNow = {
  /** "Monday" to "Sunday". */
  day: string;
  /** 0 to 23. */
  hour: number;
};

export type Scene = {
  sky: "day" | "night";
  /** What Steve is holding: a laptop or a broadcast camera. */
  job: "desk" | "camera";
  asleep: boolean;
};

export type Link = { label: string; href: string };

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function glasgowNow(date: Date): GlasgowNow {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      weekday: "long",
      hour: "numeric",
      hourCycle: "h23",
    }).formatToParts(date);
    const read = (type: string) =>
      parts.find((part) => part.type === type)?.value ?? "";
    const hour = Number.parseInt(read("hour"), 10);
    if (DAYS.includes(read("weekday")) && Number.isFinite(hour)) {
      return { day: read("weekday"), hour: hour % 24 };
    }
  } catch {
    // No time zone data. The visitor's own clock is the next best guess.
  }
  return { day: DAYS[date.getDay()], hour: date.getHours() };
}

const isWeekend = ({ day }: GlasgowNow) =>
  day === "Saturday" || day === "Sunday";
const smallHours = ({ hour }: GlasgowNow) => hour >= 23 || hour < 6;
const partOfDay = ({ hour }: GlasgowNow) =>
  hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";

export function sceneFor(now: GlasgowNow): Scene {
  return {
    sky: now.hour >= 18 || now.hour < 6 ? "night" : "day",
    job: !isWeekend(now) && now.hour >= 9 && now.hour < 18 ? "desk" : "camera",
    asleep: smallHours(now),
  };
}

/** What Steve says when the page opens. */
export function greeting(now: GlasgowNow): string {
  if (smallHours(now)) {
    return "It's the small hours in Glasgow, so I'm asleep, with any luck. The crew will show you round.";
  }
  if (sceneFor(now).job === "desk") {
    return `It's ${now.day} ${partOfDay(now)} in Glasgow, so I'm at the day job. Have a look round.`;
  }
  if (isWeekend(now)) {
    return `It's ${now.day} ${partOfDay(now)} in Glasgow. Weekends, odds are I'm behind a camera.`;
  }
  if (now.hour < 9) {
    return `It's early on ${now.day} in Glasgow. Kettle's on. Have a look round.`;
  }
  return `It's ${now.day} evening in Glasgow. Odds are I'm behind a camera, or building something for these two.`;
}

/** The crab keeps Bin Man's hours and Bin Man's manner. */
export function crabGreeting({ hour }: GlasgowNow): string {
  if (hour >= 5 && hour < 12) return "Morning. Kettle's on, gloves are on.";
  if (hour >= 12 && hour < 18) return "Afternoon. Lovely day for a rummage.";
  if (hour >= 18 && hour < 23) return "Evening. Streetlights are on, so am I.";
  return "Night shift. Just us and the foxes.";
}
