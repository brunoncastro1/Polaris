import "server-only";
import { cookies } from "next/headers";
import { demoMode, DEMO_COOKIE } from "./config";
import { demoData } from "./demo-data";
import { supabaseServer } from "./supabase/server";
import { supabaseAdmin } from "./supabase/admin";
import { isAdmin } from "./admin";
import { readClientContract } from "./client-contract";
import { defaultCleaningProducts, defaultCleaningTeam } from "./portal-defaults";
import { uniluxCompletedVisits } from "./unilux-history";
import type { PortalData, Visit } from "./types";

const uniluxClientId = "4d69ff0a-d5ff-4b54-ab5e-385b67730199";
const testClientId = "debeafee-8546-43a5-86bc-ce255fa025e5";

/** Returns the signed-in client's data, or null when nobody is signed in. */
export async function getPortalData(): Promise<PortalData | null> {
  if (demoMode) {
    const store = await cookies();
    return store.get(DEMO_COOKIE)?.value === "1" ? demoData : null;
  }
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;

  const { data: member } = await sb.from("client_users").select("name, client_id, clients(*)").eq("auth_user_id", user.id).limit(1).maybeSingle();
  const c: any = member?.clients;
  if (!c) return { client: { name: user.email ?? "", contactName: user.email ?? "", email: user.email ?? "", phone: "", address: "", plan: "", accessNotes: "", preferences: "", clientSince: null }, visits: [], invoices: [] };

  return loadClientPortal(sb, c, member?.name, user.email);
}

export async function getAdminPortalPreview(clientId: string): Promise<PortalData | null> {
  if (!(await isAdmin())) return null;
  const db = supabaseAdmin();
  const { data: client, error } = await db.from("clients").select("*").eq("id", clientId).maybeSingle();
  if (error) throw error;
  return client ? loadClientPortal(db, client) : null;
}

async function loadClientPortal(sb: Awaited<ReturnType<typeof supabaseServer>>, c: any, contactName?: string | null, email?: string): Promise<PortalData> {

  // Visits and photos are read separately so a problem with photos can never hide the visit list.
  const [{ data: vs, error: ve }, { data: inv, error: ie }, contract] = await Promise.all([
    sb.from("visits").select("*").eq("client_id", c.id).in("status",["scheduled","completed"]).order("starts_at", { ascending: false }).limit(100),
    sb.from("invoices").select("*").eq("client_id", c.id).order("issued_at", { ascending: false }).limit(100),
    c.id === uniluxClientId ? readClientContract(c.id) : null,
  ]);
  if (ve) console.error("portal: visits query failed", ve);
  if (ie) console.error("portal: invoices query failed", ie);

  const visitIds = (vs ?? []).map((v: any) => v.id);
  const photosByVisit = new Map<string, any[]>();
  if (visitIds.length) {
    const { data: ph, error: pe } = await sb.from("visit_photos").select("*").in("visit_id", visitIds);
    if (pe) console.error("portal: photos query failed", pe);
    for (const p of ph ?? []) photosByVisit.set(p.visit_id, [...(photosByVisit.get(p.visit_id) ?? []), p]);
  }

  // Sign photos for visits scoped to the authenticated client or selected by an authenticated admin.
  const paths = [...photosByVisit.values()].flat().map((p) => p.storage_path);
  const signed = new Map<string, string>();
  if (paths.length) {
    const { data, error } = await supabaseAdmin().storage.from("visit-photos").createSignedUrls(paths, 3600);
    if (error) console.error("portal: signing photo URLs failed", error);
    data?.forEach((d) => d.path && d.signedUrl && signed.set(d.path, d.signedUrl));
  }

  const reportDetails=new Map<string,Visit["reportDetails"]>();
  await Promise.all((vs??[]).filter(v=>String(v.jobber_visit_id??"").startsWith("manual:")).map(async v=>{
    // This visit was first authorized through the signed-in user's RLS query above.
    const {data}=await supabaseAdmin().storage.from("visit-photos").download(`published-reports/${v.id}.json`);
    if(data)try{const r=JSON.parse(await data.text());if(r.clientId===c.id&&r.id===v.id)reportDetails.set(v.id,{title:r.title,date:r.date,site:r.site,address:r.address,summary:r.summary,tasks:r.tasks,materials:r.materials,methods:r.methods});}catch{}
  }));
  const liveVisits: Visit[] = (vs ?? []).map((v: any) => ({
    emailSentAt: v.email_sent_at,
    reportDetails:reportDetails.get(v.id),
    id: v.id, title: v.title ?? "Cleaning visit", site: v.site_name, siteAddress: v.site_address, status: v.status, startsAt: v.starts_at,
    clockIn: v.clock_in, clockOut: v.clock_out, team: v.team ?? "", tasks: Array.isArray(v.tasks) ? v.tasks : [], teamNote: v.team_note,
    photos: (photosByVisit.get(v.id) ?? []).filter((p: any) => signed.has(p.storage_path))
      .map((p: any) => ({ kind: p.kind, room: p.room, url: signed.get(p.storage_path)! })),
  }));
  const normalizedVisits = c.id === uniluxClientId
    ? liveVisits.map((v) => {
        const seed = uniluxCompletedVisits.find((candidate) => candidate.startsAt.slice(0, 10) === String(v.startsAt).slice(0, 10));
        return seed && v.status === "completed" ? {
          ...v,
          emailSentAt: v.emailSentAt ?? seed.emailSentAt,
          tasks: v.tasks.length ? v.tasks : [...seed.tasks],
          teamNote: v.teamNote ?? seed.teamNote,
        } : v;
      })
    : liveVisits;
  const visitDates = new Set(normalizedVisits.map((v) => String(v.startsAt).slice(0, 10)));
  const seededVisits = c.id === uniluxClientId
    ? uniluxCompletedVisits.filter((v) => !visitDates.has(v.startsAt.slice(0, 10)))
    : [];
  const visits = [...normalizedVisits, ...seededVisits].sort((a, b) => +new Date(b.startsAt) - +new Date(a.startsAt));

  return {
    client: { name: c.name, contactName: contactName || c.contact_name || c.name, email: email ?? c.email ?? "", phone: c.phone ?? "", address: c.address ?? "", plan: c.plan ?? "",
      accessNotes: c.access_notes ?? "", preferences: c.preferences ?? "", clientSince: c.client_since,
      cleaningProducts: defaultCleaningProducts,
      teamMembers: c.id === testClientId ? defaultCleaningTeam : [],
      weeklyCleaningSince: c.id === uniluxClientId ? "2026-12-18" : undefined,
      monthlyContractAmount: contract?.confirmed && typeof contract.amount === "number" && Number.isFinite(contract.amount) ? contract.amount : undefined },
    visits,
    invoices: (inv ?? []).map((i: any) => ({ id: i.id, number: i.number ?? "", subject: i.subject ?? "", issuedAt: i.issued_at,
      dueAt: i.due_at, total: Number(i.total), balance: Number(i.balance), status: i.status ?? "", paymentUrl: i.payment_url })),
  };
}
