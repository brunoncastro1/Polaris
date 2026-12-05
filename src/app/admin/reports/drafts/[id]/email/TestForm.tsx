"use client";
import {useActionState} from "react";
import {sendTestEmail} from "./actions";
export default function TestForm({reportId,deliveryReady}:{reportId:string;deliveryReady:boolean}){
  const [state,action,pending]=useActionState(sendTestEmail,{});
  return <form action={action} className="panel team-form"><h2>Send an internal test first</h2><p className="hint">This sends the preview only. It does not release the report, create client access or email the client.</p><input type="hidden" name="reportId" value={reportId}/><label>Test recipient email<input type="email" name="testEmail" required autoComplete="email" defaultValue="bruno@polarisproclean.com"/></label><button className="btn" disabled={pending||!deliveryReady}>{pending?"Sending test…":"Send test only — not to client"}</button>{state.error&&<p className="err" role="alert">{state.error}</p>}{state.message&&<p className="okmsg" role="status">{state.message}</p>}</form>;
}
