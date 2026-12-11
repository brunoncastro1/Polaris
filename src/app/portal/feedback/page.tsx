import NpsForm from "./NpsForm";
import {getPortalData} from "@/lib/data";
import FeedbackForm from "./FeedbackForm";
export default async function Feedback(){
  const data=(await getPortalData())!;
  return <div style={{maxWidth:720,margin:"0 auto"}}><p className="k">POLARIS PRO CLEAN / CLIENT CARE</p><h1>How did we do?</h1><p className="sub">Tell us what worked well or what needs attention. Your feedback is shared privately with the Polaris team.</p><NpsForm/><div className="panel" style={{marginTop:22}}><FeedbackForm visits={data.visits.filter(v=>v.status==="completed").map(v=>({id:v.id,title:v.title,date:v.startsAt,site:v.site}))}/></div></div>;
}
