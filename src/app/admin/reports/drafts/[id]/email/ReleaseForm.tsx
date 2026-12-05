"use client";
import {useActionState} from "react";
import {approveAndSend} from "./actions";
export default function ReleaseForm({reportId,contactId,email,deliveryReady}:{reportId:string;contactId:string;email:string;deliveryReady:boolean}){
  const [state,action,pending]=useActionState(approveAndSend,{});
  return <form action={action} className="panel team-form"><h2>Separate client release — requires your approval</h2><input type="hidden" name="reportId" value={reportId}/><input type="hidden" name="contactId" value={contactId}/><label className="team-task"><input style={{width:"auto"}} type="checkbox" disabled={!deliveryReady} name="approve" value="yes" required/>I approve releasing this report to this client and sending the welcome email and secure access instructions to {email}.</label><button className="btn" disabled={pending||!deliveryReady}>{pending?"Releasing approved report…":"Approve release & send welcome email"}</button>{state.error&&<p className="err" role="alert">{state.error}</p>}{state.message&&<p className="okmsg" role="status">{state.message}</p>}</form>;
}
