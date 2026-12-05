import "server-only";
import {Resend} from "resend";
import {supabaseAdmin} from "./supabase/admin";
import {siteUrl} from "./config";
import {fmtDate} from "./format";
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]!));
export type WelcomeReportEmail={firstName:string;company:string;title:string;date:string;email:string;portalUrl:string;activationUrl?:string;preview?:boolean};
export function welcomeReportEmailHtml(v:WelcomeReportEmail){
  return `<!doctype html><html><body style="margin:0;background:#edf2f5;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:28px 16px"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fff;border-radius:14px;overflow:hidden"><tr><td style="padding:25px 30px;background:#0a1520;border-bottom:3px solid #d0a64b"><img src="${siteUrl}/logo.png" height="76" alt="Polaris Pro Clean"></td></tr><tr><td style="padding:32px 30px 10px;color:#173548"><div style="font-size:10px;letter-spacing:2px;color:#9e7d36;font-weight:bold">POLARIS PULSE - BETA / FIRST SERVICE COMPLETE</div><h1 style="font-size:25px;line-height:1.3;margin:15px 0 22px">Dear ${esc(v.company.replace(/\s+Suite Solutions$/i, ""))} Team,</h1><p style="font-size:15px;line-height:1.8">It was an honor to complete our first cleaning service for ${esc(v.company)}. Thank you for trusting Polaris Pro Clean to care for your workspace.</p><p style="font-size:15px;line-height:1.8">Your <b>${esc(v.title)}</b> report for ${esc(fmtDate(v.date,{month:"long",day:"numeric",year:"numeric"}))} is ready in Polaris Pulse, your beta client portal, including service details, materials used and photos.</p>${v.activationUrl||v.preview?`<div style="background:#f3f7f9;padding:18px;border-radius:9px;margin-top:22px"><b style="font-size:14px">Your first time accessing the portal</b><p style="font-size:13px;line-height:1.8;margin-bottom:0">Use the secure activation link below to create your password. Then sign in with <b>${esc(v.email)}</b> to review your report and future service updates.</p></div>`:""}</td></tr><tr><td style="padding:20px 30px 10px"><a href="${esc(v.activationUrl||v.portalUrl)}" style="display:block;text-align:center;padding:15px;border-radius:8px;background:#0a4a73;color:white;font-size:14px;font-weight:bold;text-decoration:none">${v.activationUrl||v.preview?"Activate your portal access":"View your service report"}</a>${v.preview?`<p style="font-size:11px;color:#6f808b;line-height:1.7">Preview: a secure personal activation link will be generated only after approval. Nothing has been sent.</p>`:""}</td></tr><tr><td style="padding:12px 30px 28px;font-size:14px;line-height:1.8;color:#49616f">We look forward to keeping your space clean and welcoming. If anything needs another look, please share your feedback through the portal so our team can follow up.<br><br><b>The Polaris Pro Clean Team</b><br><a href="${siteUrl}/portal/feedback" style="display:inline-block;margin-top:18px;color:#0a4a73;font-weight:bold">Share feedback or request a touch-up</a></td></tr><tr><td style="background:#f3f6f8;padding:18px 30px;font-size:11px;color:#6c808d">Polaris Pro Clean · 847-383-7869<br>Your service history and photos stay organized in your client portal.</td></tr></table></td></tr></table></body></html>`;
}

/** Only invoked after an administrator explicitly approves release and this recipient. */
export async function sendFirstReportWelcome(visitId:string,contactId:string){
  const db=supabaseAdmin();
  const {data:v}=await db.from("visits").select("id,client_id,title,starts_at,status,email_sent_at,clients(name)").eq("id",visitId).single();
  const {data:contact}=await db.from("client_users").select("id,client_id,email,name,auth_user_id").eq("id",contactId).single();
  if(!v||v.status!=="completed"||!contact||contact.client_id!==v.client_id)throw new Error("Report and recipient do not match.");
  if(v.email_sent_at)return {sent:false};
  let activationUrl:string|undefined;
  if(!contact.auth_user_id){
    let result=await db.auth.admin.generateLink({type:"invite",email:contact.email,options:{data:{name:contact.name}}});
    if(result.error)result=await db.auth.admin.generateLink({type:"recovery",email:contact.email});
    if(result.error||!result.data?.properties?.hashed_token||!result.data.user)throw new Error("Could not prepare secure portal activation.");
    const type=result.data.properties.verification_type;
    if(type!=="invite"&&type!=="recovery")throw new Error("Unexpected activation type.");
    activationUrl=`${siteUrl}/auth/confirm?token_hash=${encodeURIComponent(result.data.properties.hashed_token)}&type=${type}`;
    const {error}=await db.from("client_users").update({auth_user_id:result.data.user.id,invited_at:new Date().toISOString()}).eq("id",contact.id);
    if(error)throw error;
  }
  const company=(v.clients as unknown as {name:string})?.name??"your team";
  const {error}=await new Resend(process.env.RESEND_API_KEY).emails.send({from:process.env.EMAIL_FROM!,to:[contact.email],subject:`Your first cleaning is complete | ${company} + Polaris Pro Clean`,html:welcomeReportEmailHtml({firstName:(contact.name||"there").split(" ")[0],company,title:v.title||"Initial Deep Cleaning",date:v.starts_at,email:contact.email,portalUrl:`${siteUrl}/portal/visits/${v.id}`,activationUrl})},{idempotencyKey:`first-service-welcome/${v.id}/${contact.id}`});
  if(error)throw new Error("Email could not be sent. The report remains available in the portal.");
  await db.from("visits").update({email_sent_at:new Date().toISOString()}).eq("id",v.id);
  return {sent:true};
}
