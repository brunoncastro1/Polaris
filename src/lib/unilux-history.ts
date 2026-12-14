import type { Visit } from "./types";

// Confirmed portal history for Unilux while the source visit records are being
// connected. Merge these by date only when the live database has no matching row.
export const uniluxCompletedVisits: readonly Visit[] = [
  {
    id: "portal-unilux-2026-12-11",
    title: "Weekly office cleaning",
    site: "Unilux Suite Solutions",
    siteAddress: "5545 N Northwest Hwy, Chicago, IL 60630",
    status: "completed",
    startsAt: "2026-12-11",
    clockIn: null,
    clockOut: null,
    team: "Polaris Pro Clean",
    tasks: ["Office cleaning completed", "Storage cleaning completed", "Conference Room excluded per Allison's request"],
    teamNote: "Service completed. Conference Room excluded per request.",
    emailSentAt: "2026-12-11T18:00:00Z",
    photos: [],
  },
  {
    id: "portal-unilux-2026-12-04",
    title: "Weekly office cleaning",
    site: "Unilux Suite Solutions",
    siteAddress: "5545 N Northwest Hwy, Chicago, IL 60630",
    status: "completed",
    startsAt: "2026-12-04",
    clockIn: null,
    clockOut: null,
    team: "Polaris Pro Clean",
    tasks: ["Office cleaning completed"],
    teamNote: "Service completed.",
    emailSentAt: "2026-12-04T18:00:00Z",
    photos: [],
  },
];
