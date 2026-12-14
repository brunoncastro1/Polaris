import Link from "next/link";
import type { PortalData } from "@/lib/types";
import { fmtDate, fmtTime, money } from "@/lib/format";
import VisitRow from "@/components/VisitRow";
import { upcomingVisits } from "@/lib/visit-schedule";

export default function PortalOverview({ data, preview = false }: { data: PortalData; preview?: boolean }) {
  const { client, visits, invoices } = data;
  const now = Date.now();
  const [next] = upcomingVisits(visits, client.weeklyCleaningSince, new Date(now));
  const completed = visits.filter((v) => v.status === "completed").sort((a, b) => +new Date(b.startsAt) - +new Date(a.startsAt));
  const sites = [...new Set(visits.map((v) => v.site).filter(Boolean))] as string[];
  const due = invoices.reduce((a, i) => a + i.balance, 0);
  const firstDue = invoices.filter((i) => i.balance > 0 && i.dueAt).sort((a, b) => a.dueAt!.localeCompare(b.dueAt!))[0];

  return (
    <>
      <div className="greet"><h1>Hi, {client.contactName.split(" ")[0]}</h1>
        <p className="sub">{client.name}{sites.length > 1 ? ` · ${sites.length} buildings` : client.address ? ` · ${client.address}` : ""}</p></div>
      <div className="grid3">
        <div className="panel"><div className="k">Next visit</div>
          {next ? <><div className="v">{fmtDate(next.visit?.startsAt ?? next.date)}</div><div className="sub">{next.visit ? [fmtTime(next.visit.startsAt), next.visit.site].filter(Boolean).join(" · ") : (client.plan || "Scheduled cleaning")}</div></>
                : <><div className="v">Not scheduled</div><div className="sub">We&apos;ll post it here once it&apos;s booked.</div></>}
        </div>
        <div className="panel"><div className="k">Balance due</div><div className="v">{money(due)}</div>
          <div className="sub">{due > 0 ? <span className="pill warn">{firstDue ? `Due ${fmtDate(firstDue.dueAt!, { month: "short", day: "numeric" })}` : "Open"}</span> : <span className="pill ok">{invoices.length ? "All paid" : "No open invoices"}</span>}</div></div>
        <div className="panel"><div className="k">Your plan</div><div className="v" style={{ fontSize: 19 }}>{client.plan || "Commercial cleaning"}</div>
          {client.monthlyContractAmount !== undefined && <div className="sub">{money(client.monthlyContractAmount)} per month</div>}
          {client.clientSince && <div className="sub">Client since {fmtDate(client.clientSince, { month: "long", year: "numeric" })}</div>}</div>
      </div>
      {completed.length > 0 && (
        <section className="panel" aria-labelledby="cleaning-history">
          <div className="sec-h"><h2 id="cleaning-history">Cleaning history</h2><span className="sub">{completed.length} completed</span></div>
          <div className="visits">{completed.map((v) => <VisitRow key={v.id} v={v} preview={preview} showPhoto={false} />)}</div>
        </section>
      )}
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
