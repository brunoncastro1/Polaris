import {notFound} from "next/navigation";
import {supabaseAdmin} from "@/lib/supabase/admin";
import {validReportId} from "@/lib/report-drafts";
import {feedbackToken} from "@/lib/public-feedback";
import FeedbackForm from "./FeedbackForm";
export const dynamic="force-dynamic";
export default async function PublicFeedback({params}:{params:Promise<{clientId:string}>}){
  const {clientId}=await params;if(!validReportId(clientId))notFound();
  const {data:client}=await supabaseAdmin().from("clients").select("name").eq("id",clientId).single();if(!client)notFound();
  const token=feedbackToken(clientId);
  return <main className="public-feedback-page"><header><img src="/logo.png" alt="Polaris Pro Clean"/><span>POLARIS PULSE · BETA</span></header><div className="public-feedback-body"><p className="k">{client.name} / SERVICE FEEDBACK</p><h1>How was your cleaning?</h1><p className="sub">Your feedback helps us care for your space. Tell us what went well and what needs attention.</p><div className="panel" style={{marginTop:24}}><FeedbackForm clientId={clientId} expires={token.expires} token={token.token}/></div><p className="hint">Feedback is shared privately with Polaris Pro Clean. No account or password is needed. Service reports, photos and billing remain in your secure client portal.</p><p className="hint">Questions? Call or text 847-383-7869.</p></div></main>;
}
