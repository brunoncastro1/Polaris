"use client";
import { useActionState, useState, useEffect } from "react";
import { saveReport } from "./actions";

export default function ReportForm({ clientId, clientName }: { clientId: string; clientName: string }) {
  const [state, action, pending] = useActionState(saveReport, {});
  const [id, setId] = useState("");
  useEffect(() => setId(crypto.randomUUID()), []);
  const [preview, setPreview] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [site, setSite] = useState(clientName);
  const [address, setAddress] = useState("");
  const [summary, setSummary] = useState("");
  const [tasks, setTasks] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => { const u = files.map(f => URL.createObjectURL(f)); setUrls(u); return () => u.forEach(URL.revokeObjectURL); }, [files]);
  const lines = tasks.split("\n").map(x => x.trim()).filter(Boolean);
  return <form action={action} className="team-form" style={{ marginTop: 20 }}>
    <input type="hidden" name="clientId" value={clientId} /><input type="hidden" name="reportId" value={id} />
    <div className="panel team-form" style={{ display: preview ? "none" : undefined }}>
      <label>Report title<input name="title" required maxLength={160} value={title} onChange={e=>setTitle(e.target.value)} /></label>
      <label>Service date<input name="date" type="date" required value={date} onChange={e=>setDate(e.target.value)} /></label>
      <label>Building<input name="site" required maxLength={160} value={site} onChange={e=>setSite(e.target.value)} /></label>
      <label>Building address<input name="address" maxLength={300} value={address} onChange={e=>setAddress(e.target.value)} /></label>
      <label>Service summary<textarea name="summary" required rows={4} maxLength={3000} value={summary} onChange={e=>setSummary(e.target.value)} /></label>
      <label>Completed work — one item per line<textarea name="tasks" required rows={12} maxLength={12000} value={tasks} onChange={e=>setTasks(e.target.value)} /></label>
      <label>Service photos<input name="photos" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e=>setFiles(Array.from(e.target.files??[]))} /></label>
      <p className="hint">Up to 10 photos, 5 MB each, 20 MB total. Photos are documented as service photos, without assuming before/after pairs.</p>
      <button type="button" className="btn" onClick={()=>{ if(title && date && site && summary && lines.length) setPreview(true); else window.alert("Complete the title, date, building, summary and completed work first."); }}>Review client presentation</button>
    </div>
    {preview && <div className="panel" style={{ display: "grid", gap: 18 }}>
      <div className="sec-h"><div><p className="k">Service report · {date}</p><h1>{title}</h1><p>{site}</p><p className="sub">{address}</p></div><span className="pill ok">Completed</span></div>
      <p style={{ whiteSpace: "pre-line" }}>{summary}</p>
      <div><h2>Scope completed</h2><ul className="checklist">{lines.map((t,i)=><li key={i}>{t}</li>)}</ul></div>
      <div><h2>Service photo record</h2><p className="hint">{files.length} photos</p><div className="gallery">{urls.map((url,i)=><img key={url} src={url} alt={`Service photo ${i+1}`} />)}</div></div>
      <p className="hint">This report shows the service date and scope. Clock-in, clock-out and duration are not included. Publishing saves to this client's portal; no email or invitation is sent.</p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}><button type="button" className="btn ghosty" onClick={()=>setPreview(false)} disabled={pending}>Edit report</button><button className="btn" disabled={pending || !id}>{pending ? "Saving…" : "Publish report to client portal"}</button></div>
    </div>}
    {state.error && <p className="err" role="alert">{state.error}</p>}
  </form>;
}
