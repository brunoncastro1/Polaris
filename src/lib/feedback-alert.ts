import "server-only";
import {Resend} from "resend";
import {supabaseAdmin} from "./supabase/admin";

/** Owner alert for every client feedback (QR and portal): good, bad, anything. Never blocks the client's submission. */
type Alert={id:string;clientId:string;name?:string|null;email?:string|null;kind:string;satisfaction?:string;area?:string;message:string;followup:boolean;source:"public_qr"|"portal"|"nps_survey"};
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const LABEL:Record<string,string>={very_satisfied:"Very satisfied",satisfied:"Satisfied",needs_attention:"Some areas need attention",not_satisfied:"Not satisfied",compliment:"Compliment",attention:"Needs attention",touchup:"Touch-up request",question:"Question"};

export async function sendFeedbackAlert(f:Alert){
  try{
    if(!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM)return;
    const to=process.env.FEEDBACK_ALERT_TO||"bruno@polarisproclean.com";
    const {data:client}=await supabaseAdmin().from("clients").select("name").eq("id",f.clientId).maybeSingle();
    const company=client?.name||"Client";
    const urgent=f.kind==="attention"||f.kind==="touchup"||f.satisfaction==="needs_attention"||f.satisfaction==="not_satisfied";
    const rating=LABEL[f.satisfaction||f.kind]||f.satisfaction||f.kind;
    const from=[f.name,f.email].filter(Boolean).join(" · ")||"Anonymous";
    const source=f.source==="public_qr"?"QR code":f.source==="nps_survey"?"Direct NPS survey":"Client portal";
    const subject=`${urgent?"[URGENT] ":""}New feedback from ${company}: ${rating}`;
    const rows:[string,string][]=[["Client",company],["Rating",rating],["Area",f.area||"-"],["From",from],["Follow-up requested",f.followup?"YES":"No"],["Source",source],["Reference",f.id.slice(0,8).toUpperCase()]];
    const html=`<div style="font-family:Arial,sans-serif;max-width:560px;color:#1e293b">
<div style="background:${urgent?"#b91c1c":"#0f1b2d"};color:#fff;padding:14px 18px;border-radius:8px 8px 0 0;font-weight:700">${urgent?"Needs attention — ":""}New client feedback</div>
<table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;font-size:14px">${rows.map(([k,v])=>`<tr><td style="padding:8px 12px;color:#64748b;width:40%;border-bottom:1px solid #e2e8f0">${k}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600">${esc(v)}</td></tr>`).join("")}</table>
<div style="padding:14px 4px;font-size:14px;line-height:1.6;white-space:pre-wrap">${esc(f.message)}</div>
<p style="font-size:13px"><a href="https://portal.polarisproclean.com/admin/feedback" style="color:#0369a1">Open the feedback inbox</a></p></div>`;
    const text=`${subject}\n\n${rows.map(([k,v])=>`${k}: ${v}`).join("\n")}\n\n${f.message}\n\nInbox: https://portal.polarisproclean.com/admin/feedback`;
    await new Resend(process.env.RESEND_API_KEY).emails.send({from:process.env.EMAIL_FROM,to:[to],replyTo:f.email||undefined,subject,html,text},{idempotencyKey:`feedback-alert/${f.id}`});
  }catch{/* the feedback is already saved; an alert failure must never affect the client */}
}
