"use client";
import {useActionState,useState} from "react";
import {saveNps} from "./actions";
export default function NpsForm({token}:{token:string}){
  const [state,action,pending]=useActionState(saveNps,{});
  const [score,setScore]=useState<number|null>(null);
  return <section className="panel nps-card">
    <p className="k">A 10-SECOND CHECK-IN</p><h2>Would you recommend Polaris?</h2>
    {state.success?<p role="status" className="okmsg">{state.message}</p>:<form action={action} className="team-form"><input type="hidden" name="token" value={token}/>
      <p className="sub">How likely are you to recommend Polaris Pro Clean to a colleague or another business? Your response is private.</p>
      <fieldset className="nps-fieldset"><legend className="hint">Select a score from 0 to 10</legend><div className="nps-scale">{Array.from({length:11},(_,i)=><label key={i} className="nps-choice"><input type="radio" name="score" value={i} checked={score===i} onChange={()=>setScore(i)} required/><span>{i}</span></label>)}</div><div className="nps-endpoints"><span>Not at all likely</span><span>Extremely likely</span></div></fieldset>
      <label>Anything we could improve? (optional)<textarea name="comment" rows={2} maxLength={1000} placeholder="Tell us what matters most to you."/></label>
      <div><button className="btn" disabled={pending||score===null}>{pending?"Submitting…":"Submit rating"}</button></div>
      {state.error&&<p className="err" role="alert">{state.error}</p>}
      <p className="hint">One rating per monthly survey. For urgent service needs, please contact the Polaris team.</p>
    </form>}
  </section>;
}
