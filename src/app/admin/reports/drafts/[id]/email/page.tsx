import Link from "next/link";
import {redirect,notFound} from "next/navigation";
import {isAdmin} from "@/lib/admin";
import {readReportDraft} from "@/lib/report-drafts";
import {supabaseAdmin} from "@/lib/supabase/admin";
import {clientUrl} from "@/lib/client-origin";
import {welcomeReportEmailHtml} from "@/lib/report-email";
import {serviceEmailSubject} from "@/lib/service-email";
import ReleaseForm from "./ReleaseForm";
import TestForm from "./TestForm";
export const dynamic="force-dynamic";
export default async function Preview({params}:{params:Promise<{id:string}>}){
  if(!(await isAdmin()))redirect("/admin");
  const {id}=await params;const draft=await readReportDraft(id);if(!draft)notFound();
  const db=supabaseAdmin();
  const {data:client}=await db.from("clients").select("name").eq("id",draft.clientId).single();
  const {data:contacts}=await db.from("client_users").select("id,name,email,auth_user_id").eq("client_id",draft.clientId).order("created_at");
  const c=contacts?.[0];if(!c||!client)notFound();
  const {data:next}=await db.from("visits").select("starts_at").eq("client_id",draft.clientId).eq("status","scheduled").gt("starts_at",new Date().toISOString()).order("starts_at").limit(1).maybeSingle();
  const html=welcomeReportEmailHtml({firstName:(c.name||"there").split(" ")[0],company:client.name,title:draft.title,date:draft.date,email:c.email,portalUrl:clientUrl("/login"),nextVisit:next?.starts_at??null,preview:true,logoSrc:"/logo.png"});
  const deliveryReady=Boolean(process.env.RESEND_API_KEY&&process.env.EMAIL_FROM);
  return <main className="wrap" style={{maxWidth:960}}><Link href={`/admin/reports/drafts/${id}`}>← Private report</Link><h1>Email review — nothing sent</h1>{!deliveryReady&&<div className="panel" role="status"><b>Email sending is not configured in this website.</b><p>Both test and client sending are disabled. Previous internal tests were sent separately through Gmail. No client email will be sent from this page until delivery is configured and you explicitly approve.</p></div>}<div className="panel"><p><b>Future client recipient — preview only:</b> {c.name} &lt;{c.email}&gt;</p><p><b>Subject:</b> {serviceEmailSubject()}</p><p className="hint">Review only. No email, invitation or portal access has been sent or created.</p></div><iframe title="Welcome email preview" srcDoc={html} sandbox="" style={{width:"100%",height:1080,border:"1px solid #d8e2e8",borderRadius:12}}/><TestForm reportId={id} deliveryReady={deliveryReady}/><ReleaseForm reportId={id} contactId={c.id} email={c.email} deliveryReady={deliveryReady}/></main>;
}
