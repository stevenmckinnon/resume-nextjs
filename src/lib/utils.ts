import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateYearsOfExperience(date: string): number {
  const startDate = new Date(date);
  const currentDate = new Date();
  const timeDifference = currentDate.getTime() - startDate.getTime();
  return Math.floor(timeDifference / (1000 * 60 * 60 * 24 * 365.25));
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** A date as a count of months, so two dates can be subtracted. */
export function monthIndex(date: Date): number {
  return date.getFullYear() * 12 + date.getMonth();
}

/** Reads the "February 2024" format used throughout resume.tsx. */
export function parseMonthYear(value: string): number {
  const [month = "", year = ""] = value.split(" ");
  const index = MONTH_NAMES.indexOf(month);
  if (index === -1 || !/^\d{4}$/.test(year)) {
    throw new Error(`Expected a date like "February 2024", got "${value}"`);
  }
  return Number(year) * 12 + index;
}
