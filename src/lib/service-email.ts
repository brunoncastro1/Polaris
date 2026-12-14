import "server-only";
import {CLIENT_PORTAL_ORIGIN} from "./client-origin";
import {fmtDate} from "./format";

/**
 * The approved "Your service has been completed" client email (design v3, approved by Bruno on Dec 5, 2026; greeting changed to "Dear <Client> Team" on Dec 13, 2026 at his request).
 * Do not change copy, colors or layout without his approval. Only the fields below vary per visit.
 * No crew names, clock-in/out times or other internal data ever appear in this email.
 */
export type ServiceEmail={
  clientName:string;          // company, shown above the title
  firstName:string;           // primary contact's first name (kept for callers; greeting now addresses the client team)
  visitDate:string;           // ISO date or timestamp of the visit
  nextVisit?:string|null;     // ISO timestamp of the next scheduled visit, if any
  button:{label:string;href:string|null}; // href null = disabled demo button (internal tests)
  note?:string;               // optional small line under the button (activation expiry, test notice)
  logoSrc?:string;
};

const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const BODY="margin:0 0 16px;font-size:16px;line-height:26px;color:#1e293b;";

function parts(v:ServiceEmail){
  const date=fmtDate(v.visitDate,{weekday:"long",month:"long",day:"numeric",year:"numeric"});
  const next=v.nextVisit?fmtDate(v.nextVisit,{weekday:"long",month:"short",day:"numeric"}):null;
  const closing=next?`We look forward to seeing you again on ${next}.`:"We look forward to seeing you again soon.";
  return {date,closing,greeting:`${v.clientName.trim()||"Valued Client"} Team`};
}

export function serviceEmailSubject(){return "Your service has been completed | Polaris Pro Clean";}

export function serviceEmailHtml(v:ServiceEmail){
  const p=parts(v),logo=v.logoSrc??`${CLIENT_PORTAL_ORIGIN}/logo.png`;
  const btn="display:inline-block;padding:13px 24px;font-size:15px;line-height:20px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;";
  const label=`<span class="gm-screen"><span class="gm-diff">${esc(v.button.label)}</span></span>`;
  const button=v.button.href?`<a href="${esc(v.button.href)}" target="_blank" style="${btn}">${label}</a>`:`<span style="${btn}opacity:.7;">${label}</span>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>Your service has been completed</title>
<style>
  u + .body .gm-screen{background:#000;mix-blend-mode:screen;}
  u + .body .gm-diff{background:#000;mix-blend-mode:difference;}
  @media (max-width:480px){ .pad{padding-left:24px!important;padding-right:24px!important} .h1{font-size:23px!important;line-height:29px!important} }
</style>
</head>
<body class="body" style="margin:0;padding:0;background-color:#eef3f7;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">Thank you for trusting Polaris Pro Clean with your space.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#eef3f7" style="background-color:#eef3f7;">
<tr><td align="center" style="padding:24px 12px;">
<!--[if mso]><table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#ffffff;border-radius:14px;overflow:hidden;font-family:Inter,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;">
  <tr><td align="center" bgcolor="#070b14" style="background-color:#070b14;background-image:linear-gradient(#070b14,#070b14);padding:32px 30px 24px;">
    <img src="${esc(logo)}" width="200" alt="Polaris Pro Clean" style="display:block;width:200px;max-width:70%;height:auto;margin:0 auto;border:0;">
  </td></tr>
  <tr><td height="3" bgcolor="#38bdf8" style="background-color:#38bdf8;background-image:linear-gradient(#38bdf8,#38bdf8);font-size:0;line-height:0;">&nbsp;</td></tr>
  <tr><td class="pad" bgcolor="#0f1b2d" style="background-color:#0f1b2d;background-image:linear-gradient(#0f1b2d,#0f1b2d);padding:26px 36px 28px;">
    <div class="gm-screen"><div class="gm-diff">
    <p style="margin:0 0 8px;font-size:12px;line-height:16px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;color:#7dd3fc;">${esc(v.clientName)}</p>
    <h1 class="h1" style="margin:0 0 8px;font-size:26px;line-height:32px;font-weight:700;letter-spacing:-0.3px;color:#ffffff;">Your service has been completed</h1>
    <p style="margin:0;font-size:15px;line-height:22px;color:#a9b8cc;">${esc(p.date)}</p>
    </div></div>
  </td></tr>
  <tr><td class="pad" style="padding:30px 36px 0;">
    <p style="${BODY}">Dear ${esc(p.greeting)},</p>
    <p style="${BODY}">Thank you for trusting Polaris Pro Clean with your space. Your service is complete, and our team took great care to leave everything clean, fresh and ready for you.</p>
    <p style="${BODY}margin-bottom:0;">We truly appreciate the opportunity to serve you. Your trust means a lot to us, and we are committed to earning it on every visit. ${esc(p.closing)}</p>
  </td></tr>
  <tr><td class="pad" style="padding:24px 36px 0;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f1f5f9" style="background-color:#f1f5f9;border-radius:10px;">
      <tr><td style="padding:20px 22px;">
        <p style="margin:0 0 14px;font-size:15px;line-height:24px;color:#1e293b;">Your full service report and photos are available in <strong style="color:#0b1220;">Polaris Pulse</strong>, your client portal.</p>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr>
          <td bgcolor="#0f1b2d" style="background-color:#0f1b2d;background-image:linear-gradient(#0f1b2d,#0f1b2d);border-radius:8px;">${button}</td>
        </tr></table>${v.note?`
        <p style="margin:12px 0 0;font-size:12px;line-height:18px;color:#526070;">${esc(v.note)}</p>`:""}
      </td></tr>
    </table>
  </td></tr>
  <tr><td class="pad" style="padding:28px 36px 32px;">
    <p style="margin:0 0 18px;font-size:16px;line-height:26px;color:#1e293b;">It's a pleasure to work with you.</p>
    <p style="margin:0 0 4px;font-size:15px;line-height:24px;color:#334155;">Warm regards,</p>
    <p style="margin:0;font-size:15px;line-height:22px;font-weight:700;color:#0b1220;">Bruno Castro</p>
    <p style="margin:2px 0 0;font-size:14px;line-height:21px;color:#64748b;">Founder &amp; CEO, Polaris Pro Clean<br><a href="tel:+18473837869" style="color:#0369a1;text-decoration:none;">(847) 383-7869</a></p>
  </td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;
}

export function serviceEmailText(v:ServiceEmail){
  const p=parts(v);
  return `Your service has been completed
${v.clientName} · ${p.date}

Dear ${p.greeting},

Thank you for trusting Polaris Pro Clean with your space. Your service is complete, and our team took great care to leave everything clean, fresh and ready for you.

We truly appreciate the opportunity to serve you. Your trust means a lot to us, and we are committed to earning it on every visit. ${p.closing}

Your full service report and photos are available in Polaris Pulse, your client portal.
${v.button.href?`${v.button.label}: ${v.button.href}`:`${v.button.label} (disabled in this test)`}${v.note?`\n${v.note}`:""}

It's a pleasure to work with you.

Warm regards,
Bruno Castro
Founder & CEO, Polaris Pro Clean
(847) 383-7869`;
}
