import Link from "next/link";
import Image from "next/image";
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
      {client.cleaningProducts?.length ? (
        <section className="panel" aria-labelledby="cleaning-products">
          <div className="sec-h"><h2 id="cleaning-products">Cleaning products</h2></div>
          <ul className="cleaning-products">
            {client.cleaningProducts.map((product) => (
              <li key={product.image}>
                <Image src={`/cleaning-products/${product.image}.webp`} alt="" width={90} height={130} unoptimized />
                <div><strong>{product.name}</strong><p className="sub">{product.use}</p></div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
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
      {done.length ? <div className="visits">{done.map((v) => preview ? <div className="panel" key={v.id}>{fmtDate(v.startsAt)} · {v.title}</div> : <VisitRow key={v.id} v={v} />)}</div>
                   : <div className="panel empty">Completed visits will be listed here.</div>}
    </>
  );
}
