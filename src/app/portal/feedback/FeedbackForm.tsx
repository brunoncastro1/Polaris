"use client";
import {useActionState,useState,useEffect} from "react";
import {saveFeedback} from "./actions";
import {fmtDate} from "@/lib/format";
export default function FeedbackForm({visits}:{visits:{id:string;title:string;date:string;site:string|null}[]}){
  const [state,action,pending]=useActionState(saveFeedback,{});
  const [id,setId]=useState("");useEffect(()=>setId(crypto.randomUUID()),[]);
  if(state.success)return <div role="status"><h2>Thank you for your feedback.</h2><p>The Polaris team has received your note. If you requested follow-up, we will review the details with you.</p><p className="hint">Reference: {state.reference}</p></div>;
  return <form action={action} className="team-form"><input type="hidden" name="submissionId" value={id}/><label>Service visit<select name="visitId"><option value="">General feedback</option>{visits.map(v=><option key={v.id} value={v.id}>{fmtDate(v.date)} · {v.site} · {v.title}</option>)}</select></label><label>What would you like to share?<select name="kind" required><option value="compliment">Everything looks good</option><option value="attention">An area needs attention</option><option value="touchup">Request a touch-up</option><option value="question">Question or suggestion</option></select></label><label>Area or room<input name="area" placeholder="For example: entrance glass, restroom, meeting room" maxLength={160}/></label><label>Your feedback<textarea name="message" required minLength={3} maxLength={5000} rows={6} placeholder="Please describe what we should know or take another look at."/></label><label>Follow-up preference<select name="followup"><option value="yes">Please contact me</option><option value="no">No follow-up needed</option></select></label>{state.error&&<p className="err" role="alert">{state.error}</p>}<button className="btn" disabled={pending||!id}>{pending?"Sending feedback…":"Send private feedback"}</button></form>;
}
