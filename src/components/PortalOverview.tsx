import Link from "next/link";
import Image from "next/image";
import type { PortalData } from "@/lib/types";
import { fmtDate, fmtTime, duration, money } from "@/lib/format";
import BeforeAfter from "@/components/BeforeAfter";
import { upcomingVisits } from "@/lib/visit-schedule";

export default function PortalOverview({ data, preview = false }: { data: PortalData; preview?: boolean }) {
  const { client, visits, invoices } = data;
  const now = Date.now();
  const [next] = upcomingVisits(visits, client.weeklyCleaningSince, new Date(now));
  const last = visits.find((v) => v.status === "completed");
  const sites = [...new Set(visits.map((v) => v.site).filter(Boolean))] as string[];
  const due = invoices.reduce((a, i) => a + i.balance, 0);
  const firstDue = invoices.filter((i) => i.balance > 0 && i.dueAt).sort((a, b) => a.dueAt!.localeCompare(b.dueAt!))[0];

  return (
    <>
      <div className="greet"><h1>Hi, {client.contactName.split(" ")[0]}</h1>
        <p className="sub">{client.name}{sites.length > 1 ? ` · ${sites.length} buildings` : client.address ? ` · ${client.address}` : ""}</p></div>
      <div className="grid3">
        <div className="panel"><div className="k">Next visit</div>
          {next ? <><div className="v">{fmtDate(next.visit?.startsAt ?? next.date)}</div><div className="sub">{next.visit ? [fmtTime(next.visit.startsAt), next.visit.site].filter(Boolean).join(" · ") : "Weekly Friday cleaning"}</div></>
                : <><div className="v">Not scheduled</div><div className="sub">We&apos;ll post it here once it&apos;s booked.</div></>}
        </div>
        <div className="panel"><div className="k">Balance due</div><div className="v">{money(due)}</div>
          <div className="sub">{due > 0 ? <span className="pill warn">{firstDue ? `Due ${fmtDate(firstDue.dueAt!, { month: "short", day: "numeric" })}` : "Open"}</span> : <span className="pill ok">{invoices.length ? "All paid" : "No open invoices"}</span>}</div></div>
        <div className="panel"><div className="k">Your plan</div><div className="v" style={{ fontSize: 19 }}>{client.plan || "Commercial cleaning"}</div>
          {client.monthlyContractAmount !== undefined && <div className="sub">{money(client.monthlyContractAmount)} per month</div>}
          {client.clientSince && <div className="sub">Client since {fmtDate(client.clientSince, { month: "long", year: "numeric" })}</div>}</div>
      </div>
      {client.cleaningProducts?.length ? (
        <section className="panel" aria-labelledby="overview-cleaning-products">
          <div className="sec-h"><h2 id="overview-cleaning-products">Cleaning products used</h2><span className="sub">Standard Polaris Pro Clean products</span></div>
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
      {last ? (
        <div className="panel" style={{ display: "grid", gap: 14 }}>
          <div className="sec-h"><h2>Last visit · {fmtDate(last.startsAt)}{last.site && <span className="sub" style={{ fontWeight: 400 }}> · {last.site}</span>}</h2>{!preview && <Link href={`/portal/visits/${last.id}`} style={{ fontWeight: 600 }}>Open visit →</Link>}</div>
          <div className="detail">
            <BeforeAfter photos={last.photos} />
            <div><span className="pill ok">Completed</span>
              <dl className="meta">
                {last.team && <><dt>Team</dt><dd>{last.team}</dd></>}
                {last.clockIn && last.clockOut && <><dt>Time on site</dt><dd>{fmtTime(last.clockIn)}–{fmtTime(last.clockOut)} ({duration(last.clockIn, last.clockOut)})</dd></>}
                <dt>Tasks done</dt><dd>{last.tasks.length}</dd>
              </dl>
              {last.teamNote && <div className="note"><b>Note from your team:</b> {last.teamNote}</div>}
            </div>
          </div>
        </div>
      ) : <div className="panel empty">After your first service visit, the photos and checklist will show up here.</div>}
      {!preview && sites.length > 1 && (
        <div className="panel"><h2 style={{ fontSize: 16 }}>Your buildings</h2>
          <div className="sites">{sites.map((s) => {
            const vs = visits.filter((v) => v.site === s);
            const lastS = vs.find((v) => v.status === "completed");
            const nextS = vs.filter((v) => v.status === "scheduled" && +new Date(v.startsAt) > now).sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt))[0];
            return (
              <Link key={s} className="site" href={`/portal/visits?site=${encodeURIComponent(s)}`}>
                <b>{s}</b>
                <span className="sub">Last: {lastS ? fmtDate(lastS.startsAt) : "—"} · Next: {nextS ? fmtDate(nextS.startsAt) : "—"}</span>
              </Link>
            );
          })}</div>
        </div>
      )}
    </>
  );
}
