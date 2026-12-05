import "server-only";
import {Resend} from "resend";
import {supabaseAdmin} from "./supabase/admin";
import {fmtDate} from "./format";
import {CLIENT_PORTAL_ORIGIN,clientUrl,validateClientUrl} from "./client-origin";
import {assertClientDomainReady} from "./client-domain";
import {issueClientActivation} from "./portal-activation";
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]!));
export type WelcomeReportEmail={firstName:string;company:string;title:string;date:string;email:string;portalUrl:string;activationUrl?:string;expiresAt?:string;preview?:boolean;logoSrc?:string};
function content(v:WelcomeReportEmail){
  const test=v.preview===true;
  const activating=Boolean(v.activationUrl)||test;
  const href=test?null:v.activationUrl?validateClientUrl(v.activationUrl,true):validateClientUrl(v.portalUrl);
  if(!test&&v.activationUrl&&(!v.expiresAt||!Number.isFinite(Date.parse(v.expiresAt))))throw new Error("Activation expiry must be specified before sending.");
  const expires=v.expiresAt?new Date(v.expiresAt).toLocaleString("en-US",{timeZone:"America/Chicago",month:"long",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"}):"";
  const expiry=test?"Demo only: the real email will contain a personal, single-use activation link valid for seven days. No activation link or client account has been created for this test.":activating?`Your personal activation link expires on ${expires}, seven days after it was issued. It can be used once. If it expires, reply to this email or contact me for a new link.`:"";
  const logo=test&&(v.logoSrc==="cid:polaris-logo"||v.logoSrc==="/logo.png")?v.logoSrc:`${CLIENT_PORTAL_ORIGIN}/logo.png`;
  return {test,activating,href,expiry,logo,feedback:clientUrl("/portal/feedback"),date:fmtDate(v.date,{month:"long",day:"numeric",year:"numeric"})};
}
export function welcomeReportEmailHtml(v:WelcomeReportEmail){
  const x=content(v),blue="#1b2d46",light="#25acd3",yellow="#f2c44e";
  const button=`display:block;text-align:center;padding:16px;border-radius:8px;background:${blue};color:#fff;font-size:14px;font-weight:bold;text-decoration:none`;
  return `<!doctype html><html><body style="margin:0;background:#f0f6fa;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:28px 16px"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fff;border-radius:14px;overflow:hidden">
  <tr><td style="padding:26px 30px;background:${blue};border-bottom:4px solid ${light}"><img src="${x.logo}" width="222" height="76" alt="Polaris Pro Clean" style="display:block;max-width:100%;height:auto"><div style="font-size:10px;letter-spacing:2px;color:${yellow};margin-top:15px">POLARIS PULSE · BETA${x.test?" / INTERNAL TEST":""}</div></td></tr>
  <tr><td style="padding:30px 30px 8px;color:${blue}"><h1 style="font-size:27px;line-height:1.3;margin:0 0 22px">Your first service is complete</h1><p style="font-size:15px;line-height:1.8">Hi ${esc(v.firstName)},</p><p style="font-size:15px;line-height:1.8">It was an honor to complete our first cleaning service for ${esc(v.company)}. Thank you for trusting Polaris Pro Clean to care for your workspace.</p><p style="font-size:15px;line-height:1.8">Your <b>${esc(v.title)}</b> report for ${esc(x.date)} includes service details, materials used and photos.</p><p style="font-size:14px;line-height:1.8;color:#557082">Polaris Pulse is our new client portal - you're among the first clients to use it.</p>
  ${x.activating?`<div style="background:#eff8fc;border-left:3px solid ${light};padding:18px;border-radius:7px;margin-top:22px"><b style="font-size:14px">Your personal portal access</b><p style="font-size:13px;line-height:1.8;margin-bottom:0">Create your own password using your personal activation link. Then sign in with <b>${esc(v.email)}</b> to review your photos, report and future service updates.</p></div>`:""}</td></tr>
  <tr><td style="padding:20px 30px 10px">${x.href?`<a href="${esc(x.href)}" style="${button}">${x.activating?"Activate your portal access":"View your service report"}</a>`:`<div role="presentation" style="${button};opacity:.7">Activate your portal access - demo only</div>`}${x.expiry?`<p style="font-size:12px;color:#5d7381;line-height:1.8;margin:14px 0 0">${esc(x.expiry)}</p>`:""}</td></tr>
  <tr><td style="padding:14px 30px 28px;font-size:14px;line-height:1.8;color:#3c566b">If anything needs another look, <a href="${x.feedback}" style="color:#126a91;font-weight:bold">share feedback through Polaris Pulse</a>, simply reply to this email, or call <a href="tel:18473837869" style="color:#126a91">(847) 383-7869</a>.<p>Please don't hesitate to contact me directly at <a href="tel:18473837869" style="color:#126a91">(847) 383-7869</a>.</p><p style="margin:22px 0 0"><b style="color:${blue}">Bruno Castro</b><br>Founder &amp; CEO<br>Polaris Pro Clean</p></td></tr>
  <tr><td style="background:#edf4f9;padding:20px 30px;font-size:11px;line-height:1.9;color:#5b7485">Polaris Pro Clean · Evanston, IL · (847) 383-7869<br><a href="mailto:sales@polarisproclean.com" style="color:#126a91">sales@polarisproclean.com</a> · <a href="https://polarisproclean.com" style="color:#126a91">polarisproclean.com</a></td></tr>
  </table></td></tr></table></body></html>`;
}
export function welcomeReportEmailText(v:WelcomeReportEmail){
  const x=content(v);
  return `POLARIS PULSE - BETA${x.test?" / INTERNAL TEST":""}\n\nYour first service is complete\n\nHi ${v.firstName},\n\nIt was an honor to complete our first cleaning service for ${v.company}. Thank you for trusting Polaris Pro Clean to care for your workspace.\n\nYour ${v.title} report for ${x.date} includes service details, materials used and photos.\n\nPolaris Pulse is our new client portal - you're among the first clients to use it.\n\n${x.activating?`Create your own password using your personal activation link. Then sign in with ${v.email}.\n\n`:""}${x.href?`${x.activating?"Activate your portal access":"View your service report"}: ${x.href}`:"Activation button: demo only - disabled in this test."}\n${x.expiry?`\n${x.expiry}\n`:""}\nShare feedback: ${x.feedback}\nOr simply reply to this email or call (847) 383-7869.\nPlease don't hesitate to contact me directly at (847) 383-7869.\n\nBruno Castro\nFounder & CEO\nPolaris Pro Clean\n\nPolaris Pro Clean · Evanston, IL · (847) 383-7869\nsales@polarisproclean.com · https://polarisproclean.com`;
}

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
  const email:WelcomeReportEmail={firstName:(contact.name||"there").split(" ")[0],company,title:v.title||"First Weekly Service",date:v.starts_at,email:contact.email,portalUrl:clientUrl(`/portal/visits/${v.id}`),activationUrl:activation?.url,expiresAt:activation?.expiresAt};
  const {error}=await new Resend(process.env.RESEND_API_KEY).emails.send({from:process.env.EMAIL_FROM,to:[contact.email],replyTo:"bruno@polarisproclean.com",subject:`Your first service is complete | ${company} + Polaris Pro Clean`,html:welcomeReportEmailHtml(email),text:welcomeReportEmailText(email)},{idempotencyKey:`first-service-welcome/${v.id}/${contact.id}/${activation?.deliveryKey||"active"}`});
  if(error)throw new Error("Email could not be sent. Review the delivery status before retrying.");
  const {error:trackingError}=await db.from("visits").update({email_sent_at:new Date().toISOString()}).eq("id",v.id);
  if(trackingError)throw new Error("Email was accepted but delivery tracking could not be saved. Do not resend without checking delivery status.");
  return {sent:true};
}

