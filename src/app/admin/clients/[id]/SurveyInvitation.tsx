"use client";
import {useActionState} from "react";
import {prepareNpsInvitation} from "./actions";
export default function SurveyInvitation({id}:{id:string}){
 const [state,action,pending]=useActionState(prepareNpsInvitation,{});
 return <section className="panel"><h2>Direct client survey (NPS)</h2><p className="sub">Send separately from the client portal. Review the intended recipient before sharing the private, 30-day link. Nothing is sent automatically.</p><form action={action} className="team-form"><input type="hidden" name="clientId" value={id}/><button className="btn" disabled={pending}>{pending?"Preparing…":"Prepare survey link"}</button></form>{state.error&&<p role="alert" className="err">{state.error}</p>}{state.url&&<div><label>Survey link<input readOnly value={state.url.startsWith("/")?new URL(state.url,window.location.origin).href:state.url} onFocus={e=>e.target.select()}/></label><p className="hint">Copy to a separate email after approval. No email has been sent.</p></div>}</section>;
}
