import { AppData } from "./types";

const pad = (n: number) => String(n).padStart(2, "0");

/** Local calendar date as YYYY-MM-DD (toISOString would shift IST dates back a day). */
export const localDateString = (d: Date = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Data saved by the old browser-only version, if any. */
export function loadFromLocalStorage(): AppData | null {
  const raw = localStorage.getItem("aviary_data");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
