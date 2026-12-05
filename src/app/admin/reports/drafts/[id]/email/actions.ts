"use server";
import {isAdmin} from "@/lib/admin";
import {supabaseAdmin} from "@/lib/supabase/admin";
import {readReportDraft,validReportId} from "@/lib/report-drafts";
import {publishReviewedReport} from "@/lib/publish-report";
import {sendFirstReportWelcome} from "@/lib/report-email";
import {revalidatePath} from "next/cache";
import {Resend} from "resend";
import {welcomeReportEmailHtml,welcomeReportEmailText} from "@/lib/report-email";
import {serviceEmailSubject} from "@/lib/service-email";
import {clientUrl} from "@/lib/client-origin";
import {assertClientDomainReady} from "@/lib/client-domain";
export async function sendTestEmail(_: {error?:string;message?:string},form:FormData):Promise<{error?:string;message?:string}>{
  if(!(await isAdmin()))return {error:"Sign in again."};
  const id=String(form.get("reportId")??""),email=String(form.get("testEmail")??"").trim().toLowerCase();
  if(!validReportId(id)||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return {error:"Enter a valid report and test recipient."};
  if(email!=="bruno@polarisproclean.com")return {error:"Internal tests are restricted to bruno@polarisproclean.com. Client delivery requires the separate approval step."};
  const draft=await readReportDraft(id);if(!draft)return {error:"Draft not found."};
  const db=supabaseAdmin();const {data:client}=await db.from("clients").select("name").eq("id",draft.clientId).single();
  const {data:contacts}=await db.from("client_users").select("email,name").eq("client_id",draft.clientId).order("created_at").limit(1);
  const contact=contacts?.[0];if(!client||!contact)return {error:"Client or contact not found."};
  const {data:next}=await db.from("visits").select("starts_at").eq("client_id",draft.clientId).eq("status","scheduled").gt("starts_at",new Date().toISOString()).order("starts_at").limit(1).maybeSingle();
  if(!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM)return {error:"Email delivery is not configured."};
  try{
    const content={firstName:(contact.name||"there").split(" ")[0],company:client.name,title:draft.title,date:draft.date,email:contact.email,portalUrl:clientUrl("/login"),nextVisit:next?.starts_at??null,preview:true};
    const {error}=await new Resend(process.env.RESEND_API_KEY).emails.send({from:process.env.EMAIL_FROM,to:[email],replyTo:"bruno@polarisproclean.com",subject:`[TEST - NOT SENT TO CLIENT] ${serviceEmailSubject()}`,html:welcomeReportEmailHtml(content),text:welcomeReportEmailText(content)});
    if(error)return {error:"The test email could not be delivered. Check the email provider configuration."};
    return {message:`Test email sent to ${email}. The report is still private; the client has not been emailed or invited.`};
  }catch{return {error:"The email provider could not be reached. No client email or invitation was sent."};}
}
export async function approveAndSend(_: {error?:string;message?:string},form:FormData):Promise<{error?:string;message?:string}>{
  if(!(await isAdmin()))return {error:"Sign in again."};
  if(form.get("approve")!=="yes")return {error:"Approve the specific report and recipient before releasing anything."};
  const id=String(form.get("reportId")??""),contactId=String(form.get("contactId")??"");
  if(!validReportId(id)||!validReportId(contactId))return {error:"Invalid report or recipient."};
  const draft=await readReportDraft(id);if(!draft)return {error:"Draft not found."};
  const {data:contact}=await supabaseAdmin().from("client_users").select("client_id,email").eq("id",contactId).single();
  if(!contact||contact.client_id!==draft.clientId)return {error:"Recipient does not belong to this client."};
  if(!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM)return {error:"Email delivery is not configured. Nothing has been released."};
  try{await assertClientDomainReady();await publishReviewedReport(id);const result=await sendFirstReportWelcome(id,contactId);revalidatePath("/admin");revalidatePath("/portal","layout");return {message:result.sent?`Report released and welcome email sent to ${contact.email}.`:"Report available. This welcome email was already sent; no duplicate was sent."};}
  catch(e){return {error:(e as Error).message||"Could not complete release. Review the report status before retrying."};}
}
