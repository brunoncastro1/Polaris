import Link from "next/link";
import type { PortalData } from "@/lib/types";
import { fmtDate, fmtTime } from "@/lib/format";
import VisitRow from "@/components/VisitRow";
import { upcomingVisits } from "@/lib/visit-schedule";

export default function PortalVisits({ data, site, preview = false }: { data: PortalData; site?: string; preview?: boolean }) {
  const { client, visits } = data;
  const sites = [...new Set(visits.map((v) => v.site).filter((s): s is string => Boolean(s)))].sort();
  const shown = site && sites.includes(site) ? visits.filter((v) => v.site === site) : visits;
  const upcoming = upcomingVisits(shown, site && sites.includes(site) ? undefined : client.weeklyCleaningSince);
  const done = shown.filter((v) => v.status === "completed");
  return (
    <>
      <div className="sec-h"><h2>Visits &amp; photos</h2>{sites.length > 1 && <span className="sub">{sites.length} buildings</span>}</div>
      {!preview && sites.length > 1 && (
        <nav className="rooms" aria-label="Filter by building" style={{ marginTop: 0 }}>
          <Link href="/portal/visits" className="chip" aria-current={!site ? "page" : undefined}>All buildings</Link>
          {sites.map((s) => <Link key={s} href={`/portal/visits?site=${encodeURIComponent(s)}`} className="chip" aria-current={site === s ? "page" : undefined}>{s}</Link>)}
        </nav>
      )}
      {upcoming.map(({ id, date, visit }) => (
        <div key={id} className="panel" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div style={{ minWidth: 0 }}><div className="k">Upcoming</div><b>{fmtDate(visit?.startsAt ?? date)}{visit && <> · {fmtTime(visit.startsAt)}</>}</b>
            <div className="sub">{visit ? [visit.site, visit.title, visit.team && `with ${visit.team}`].filter(Boolean).join(" · ") : (client.plan || "Scheduled cleaning")}</div></div>
          <span className="pill info">Scheduled</span>
        </div>
      ))}
      {done.length ? <section aria-labelledby="completed-cleanings"><div className="sec-h"><h2 id="completed-cleanings">Completed cleanings</h2><span className="sub">{done.length} completed</span></div><div className="visits">{done.map((v) => <VisitRow key={v.id} v={v} preview={preview} />)}</div></section> : null}
    </>
  );
}
