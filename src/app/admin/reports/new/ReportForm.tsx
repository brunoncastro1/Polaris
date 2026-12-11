"use client";
import {useActionState,useState,useEffect} from "react";
import {saveReport} from "./actions";
import ServiceReport,{type ReportContent} from "@/components/ServiceReport";
type Initial=ReportContent&{id:string};
export default function ReportForm({clientId,clientName,initial}:{clientId:string;clientName:string;initial?:Initial}){
  const [state,action,pending]=useActionState(saveReport,{});
  const [id,setId]=useState(initial?.id??"");
  useEffect(()=>{if(!initial)setId(crypto.randomUUID())},[initial]);
  const [preview,setPreview]=useState<ReportContent|null>(null);
  const [urls,setUrls]=useState<string[]>([]);
  useEffect(()=>()=>urls.forEach(u=>URL.revokeObjectURL(u)),[urls]);
  function review(form:HTMLFormElement){
    const d=new FormData(form);const text=(k:string)=>String(d.get(k)??"").trim();
    if(!text("title")||!text("date")||!text("site")||!text("summary")||!text("tasks")){window.alert("Complete the title, date, building, summary and completed work first.");return;}
    const lines=(k:string)=>text(k).split("\n").map(x=>x.trim()).filter(Boolean);
    const files=d.getAll("photos").filter((f):f is File=>f instanceof File&&f.size>0);
    const images=files.map(f=>URL.createObjectURL(f));setUrls(images);
    const captions=lines("captions");const photos=images.length?images.map((url,i)=>({url,caption:captions[i]||`Service photo ${i+1}`})):(initial?.photos??[]).map((p,i)=>({...p,caption:captions[i]||p.caption}));
    setPreview({title:text("title"),date:text("date"),site:text("site"),address:text("address"),summary:text("summary"),tasks:lines("tasks"),materials:lines("materials"),methods:lines("methods"),photos,team:text("team")});
  }
  return <form action={action} className="team-form" style={{marginTop:20}}>
    <input type="hidden" name="clientId" value={clientId}/><input type="hidden" name="reportId" value={id}/><input type="hidden" name="mode" value="draft"/>
    <div className="panel team-form" style={{display:preview?"none":undefined}}>
      <p className="hint">Prepare once, review visually, and save privately. Nothing is sent to the client from this form.</p>
      <label>Report title<input name="title" required maxLength={160} defaultValue={initial?.title??""}/></label>
      <label>Service date<input name="date" type="date" required defaultValue={initial?.date??""}/></label>
      <label>Building<input name="site" required maxLength={160} defaultValue={initial?.site??clientName}/></label>
      <label>Building address<input name="address" maxLength={300} defaultValue={initial?.address??""}/></label>
      <label>Service team<input name="team" maxLength={200} defaultValue={initial?.team??""}/></label>
      <label>Service summary<textarea name="summary" required rows={4} maxLength={3000} defaultValue={initial?.summary??""}/></label>
      <label>Completed work — one area and task per line (only verified work)<textarea name="tasks" required rows={12} placeholder={"Entrance: ...\nOffice: ...\nConference room: ...\nKitchen: ...\nRestroom: ..."} maxLength={12000} defaultValue={initial?.tasks.join("\n")??""}/></label>
      <label>Materials used — exact product and application, one per line<textarea name="materials" rows={6} maxLength={6000} defaultValue={initial?.materials.join("\n")??""}/></label>
      <label>Methods — one item per line<textarea name="methods" rows={5} maxLength={6000} defaultValue={initial?.methods.join("\n")??""}/></label>
      <label>Service photos<input name="photos" type="file" multiple accept="image/jpeg,image/png,image/webp"/></label>
      <p className="hint">Up to 10 photos, 5 MB each, 20 MB total. Use only client-authorized areas; caption by room. When editing, leave this empty to keep saved photos.</p>
      <label>Photo captions — in upload order<textarea name="captions" rows={5} maxLength={3000} defaultValue={initial?.photos.map(p=>p.caption).join("\n")??""}/></label>
      <button type="button" className="btn" onClick={e=>review(e.currentTarget.form!)}>Review visual report</button>
    </div>
    {preview&&<><div className="report-toolbar"><button type="button" className="btn ghosty" onClick={()=>setPreview(null)} disabled={pending}>Edit report</button><span>Preview only · not visible to client</span><button className="btn" disabled={pending||!id}>{pending?"Saving privately…":"Save private draft"}</button></div><ServiceReport report={preview} draft/></>}
    {state.error&&<p className="err" role="alert">{state.error}</p>}
  </form>;
}
