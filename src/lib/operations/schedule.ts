import { date } from "../finance/query";
import { instant } from "../trainer/validation";

export function sessionTiming(row: Record<string, unknown>) {
  const start = instant(row.start);
  const end = instant(row.end);
  if (!start || !end || !date(start.slice(0, 10)) || !date(end.slice(0, 10)) || Date.parse(start) >= Date.parse(end)
      || typeof row.timeZone !== "string" || !/^(?:UTC|[A-Za-z_+-]+\/[A-Za-z0-9_+/-]+)$/.test(row.timeZone)) {
    throw Error("Invalid scheduled times");
  }
  const timeZone = row.timeZone;
  const dayFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone });
  const timeFormat = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone, hourCycle: "h23" });
  const startDay = dayFormat.format(Date.parse(start));
  const endDay = dayFormat.format(Date.parse(end));
  const endLabel = startDay === endDay ? timeFormat.format(Date.parse(end)) : endDay + " " + timeFormat.format(Date.parse(end));
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(Date.parse(start));
  const calendar = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const localDate = [calendar.year, calendar.month, calendar.day].join("-");
  return { start, end, timeZone, startDay, localDate, startTime: timeFormat.format(Date.parse(start)), endLabel };
}
