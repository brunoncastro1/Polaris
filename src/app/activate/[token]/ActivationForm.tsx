"use client";
import {useActionState} from "react";
import {activateAccess} from "./actions";
export default function ActivationForm({token}:{token:string}){
  const [state,action,pending]=useActionState(activateAccess,{});
  return <form action={action} className="team-form"><input type="hidden" name="token" value={token}/><label>New password<input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required/></label><label>Repeat password<input name="confirm" type="password" autoComplete="new-password" minLength={8} maxLength={128} required/></label>{state.error&&<p className="err" role="alert">{state.error}</p>}<button className="btn" disabled={pending}>{pending?"Activating your access…":"Create password & view your report"}</button></form>;
}
