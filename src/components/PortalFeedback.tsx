import { getPortalData } from "@/lib/data";
import type { PortalData } from "@/lib/types";
import FeedbackForm from "@/app/portal/feedback/FeedbackForm";

export default async function PortalFeedback({ data: providedData, preview = false }: { data?: PortalData; preview?: boolean } = {}) {
  const data = providedData ?? (await getPortalData())!;
  return <div style={{ maxWidth: 720, margin: "0 auto" }}><p className="k">POLARIS PRO CLEAN / CLIENT CARE</p><h1>How did we do?</h1><p className="sub">Tell us what worked well or what needs attention. Your feedback is shared privately with the Polaris team.</p><div className="panel" style={{ marginTop: 22 }}><FeedbackForm preview={preview} visits={data.visits.filter(v => v.status === "completed").map(v => ({ id: v.id, title: v.title, date: v.startsAt, site: v.site }))} /></div></div>;
}
