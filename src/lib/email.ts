import "server-only";
import { Resend } from "resend";
import { supabaseAdmin } from "./supabase/admin";
import { clientUrl } from "./client-origin";
import { serviceEmailHtml, serviceEmailText, serviceEmailSubject } from "./service-email";

export type EmailVisit = { clientName: string; firstName: string; startsAt: string; nextVisit: string | null; reportUrl: string };

/** The approved "Your service has been completed" design. See service-email.ts. */
export function visitEmailHtml(v: EmailVisit) {
  return serviceEmailHtml(visitContent(v));
}
const visitContent = (v: EmailVisit) => ({
  clientName: v.clientName, firstName: v.firstName, visitDate: v.startsAt, nextVisit: v.nextVisit,
  button: { label: "View service report", href: v.reportUrl },
});

/** Build and send the visit summary for a completed visit, once. */
export async function sendVisitEmail(visitId: string) {
  const db = supabaseAdmin();
  const { data: v } = await db.from("visits").select("*, clients(*)").eq("id", visitId).single();
  if (!v || v.email_sent_at || v.status !== "completed") return { sent: false };
  const { data: contacts } = await db.from("client_users").select("email").eq("client_id", v.client_id);
  const to = [...new Set([v.clients?.email, ...(contacts ?? []).map((c) => c.email)].filter(Boolean).map((e) => String(e).toLowerCase()))];
  if (!to.length) return { sent: false };

  const { data: next } = await db.from("visits").select("starts_at").eq("client_id", v.client_id).eq("status", "scheduled")
    .gt("starts_at", new Date().toISOString()).order("starts_at").limit(1).maybeSingle();

  const content = visitContent({
    clientName: v.clients.name, firstName: String(v.clients.contact_name || v.clients.name).split(" ")[0],
    startsAt: v.starts_at, nextVisit: next?.starts_at ?? null, reportUrl: clientUrl(`/portal/visits/${visitId}`),
  });

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM!, to, replyTo: "bruno@polarisproclean.com",
    subject: serviceEmailSubject(), html: serviceEmailHtml(content), text: serviceEmailText(content),
  }, { idempotencyKey: `visit-summary/${visitId}` });
  if (error) throw new Error("Email failed: " + JSON.stringify(error));
  await db.from("visits").update({ email_sent_at: new Date().toISOString() }).eq("id", visitId);
  return { sent: true };
}
