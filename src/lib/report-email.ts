import "server-only";
import {Resend} from "resend";
import {supabaseAdmin} from "./supabase/admin";
import {serviceEmailHtml,serviceEmailText,serviceEmailSubject,type ServiceEmail} from "./service-email";
import {CLIENT_PORTAL_ORIGIN,clientUrl,validateClientUrl} from "./client-origin";
import {assertClientDomainReady} from "./client-domain";
import {issueClientActivation} from "./portal-activation";
export type WelcomeReportEmail={firstName:string;company:string;title:string;date:string;email:string;portalUrl:string;activationUrl?:string;expiresAt?:string;nextVisit?:string|null;preview?:boolean;logoSrc?:string};
function content(v:WelcomeReportEmail):ServiceEmail{
  const test=v.preview===true;
  const href=test?null:v.activationUrl?validateClientUrl(v.activationUrl,true):validateClientUrl(v.portalUrl);
  if(!test&&v.activationUrl&&(!v.expiresAt||!Number.isFinite(Date.parse(v.expiresAt))))throw new Error("Activation expiry must be specified before sending.");
  const expires=v.expiresAt?new Date(v.expiresAt).toLocaleString("en-US",{timeZone:"America/Chicago",month:"long",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"}):"";
  const note=test?"Demo only — internal test: the button is disabled. The real email links to this client's report (with a personal, single-use activation link if they have not signed in yet).":v.activationUrl?`This personal link lets you create your password for ${v.email}. It works once and expires on ${expires}. If it expires, just reply to this email.`:undefined;
  const logo=test&&(v.logoSrc==="cid:polaris-logo"||v.logoSrc==="/logo.png")?v.logoSrc:`${CLIENT_PORTAL_ORIGIN}/logo.png`;
  return {clientName:v.company,firstName:v.firstName,visitDate:v.date,nextVisit:v.nextVisit??null,button:{label:"View service report",href},note,logoSrc:logo};
}
export function welcomeReportEmailHtml(v:WelcomeReportEmail){return serviceEmailHtml(content(v));}
export function welcomeReportEmailText(v:WelcomeReportEmail){return serviceEmailText(content(v));}

/** Called only after the exact report and recipient have been approved. No previews call this function. */
export async function sendFirstReportWelcome(visitId:string,contactId:string){
  if(!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM)throw new Error("Email delivery is not configured.");
  await assertClientDomainReady();
  const db=supabaseAdmin();
  const {data:v}=await db.from("visits").select("id,client_id,title,starts_at,status,email_sent_at,clients(name)").eq("id",visitId).single();
  const {data:contact}=await db.from("client_users").select("id,client_id,email,name,auth_user_id").eq("id",contactId).single();
  if(!v||v.status!=="completed"||!contact||contact.client_id!==v.client_id)throw new Error("Report and recipient do not match.");
  if(v.email_sent_at)return {sent:false};
  const authUser=contact.auth_user_id?(await db.auth.admin.getUserById(contact.auth_user_id)).data.user:null;
  const activation=authUser?.last_sign_in_at?null:await issueClientActivation(contactId,visitId);
  const company=(v.clients as unknown as {name:string})?.name??"your team";
  const {data:next}=await db.from("visits").select("starts_at").eq("client_id",v.client_id).eq("status","scheduled").gt("starts_at",new Date().toISOString()).order("starts_at").limit(1).maybeSingle();
  const email:WelcomeReportEmail={nextVisit:next?.starts_at??null,firstName:(contact.name||"there").split(" ")[0],company,title:v.title||"First Weekly Service",date:v.starts_at,email:contact.email,portalUrl:clientUrl(`/portal/visits/${v.id}`),activationUrl:activation?.url,expiresAt:activation?.expiresAt};
  const {error}=await new Resend(process.env.RESEND_API_KEY).emails.send({from:process.env.EMAIL_FROM,to:[contact.email],replyTo:"bruno@polarisproclean.com",subject:serviceEmailSubject(),html:welcomeReportEmailHtml(email),text:welcomeReportEmailText(email)},{idempotencyKey:`first-service-welcome/${v.id}/${contact.id}/${activation?.deliveryKey||"active"}`});
  if(error)throw new Error("Email could not be sent. Review the delivery status before retrying.");
  const {error:trackingError}=await db.from("visits").update({email_sent_at:new Date().toISOString()}).eq("id",v.id);
  if(trackingError)throw new Error("Email was accepted but delivery tracking could not be saved. Do not resend without checking delivery status.");
  return {sent:true};
}

