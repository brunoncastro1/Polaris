import Link from "next/link";
import type { Visit } from "@/lib/types";
import { fmtDate, duration } from "@/lib/format";

export default function VisitRow({ v, preview = false, showPhoto = true }: { v: Visit; preview?: boolean; showPhoto?: boolean }) {
  const thumb = v.photos.find((p) => p.kind === "after") ?? v.photos[0];
  const hasPhoto = showPhoto && Boolean(thumb);
  const row = (
    <>
      <div className="date"><b>{fmtDate(v.startsAt, { day: "numeric" })}</b><span>{fmtDate(v.startsAt, { month: "short" })}</span></div>
      <div style={{ minWidth: 0 }}>
        <h3>{v.title}</h3>
        <p>{[v.site, v.team, v.clockIn && v.clockOut ? duration(v.clockIn, v.clockOut) : null, v.photos.length ? `${v.photos.length} photos` : null].filter(Boolean).join(" · ")}</p>
      </div>
      <div className="visit-status">
        <span className="pill ok">✓ Completed</span>
        {v.emailSentAt && <span className="email-status">✓ Email sent</span>}
      </div>
      {hasPhoto ? <img className="thumb" src={thumb.url} alt="" /> : null}
    </>
  );
  const className = `visit${hasPhoto ? " with-photo" : ""}`;
  return preview ? <div className={className}>{row}</div> : <Link className={className} href={`/portal/visits/${v.id}`}>{row}</Link>;
}
