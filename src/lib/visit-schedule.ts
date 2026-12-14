import type { Visit } from "./types";

const chicagoDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Chicago" });
const weekMs = 7 * 24 * 60 * 60 * 1000;

export function upcomingVisits(visits: Visit[], weeklyCleaningSince?: string, now = new Date()) {
  const scheduled = visits.filter((visit) => visit.status === "scheduled" && +new Date(visit.startsAt) > +now);
  const upcoming = scheduled.map((visit) => ({ id: visit.id, date: chicagoDate.format(new Date(visit.startsAt)), visit: visit as Visit | null }));

  if (weeklyCleaningSince) {
    const occupied = new Set(visits.map((visit) => chicagoDate.format(new Date(visit.startsAt))));
    const first = Date.parse(weeklyCleaningSince);
    const today = Date.parse(chicagoDate.format(now));
    const next = first + Math.max(0, Math.ceil((today - first) / weekMs)) * weekMs;

    for (let offset = 0; offset < 4; offset++) {
      const date = new Date(next + offset * weekMs).toISOString().slice(0, 10);
      if (!occupied.has(date)) upcoming.push({ id: date, date, visit: null });
    }
  }

  return upcoming.sort((a, b) => a.date.localeCompare(b.date) || (a.visit?.startsAt ?? "").localeCompare(b.visit?.startsAt ?? ""));
}
