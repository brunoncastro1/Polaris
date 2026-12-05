import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { demoMode } from "@/lib/config";
import { supabaseAdmin } from "@/lib/supabase/admin";
import ReportForm from "./ReportForm";
import {readReportDraft,draftPresentation} from "@/lib/report-drafts";

export const dynamic = "force-dynamic";
export default async function NewReport({ searchParams }: { searchParams: Promise<{ clientId?: string; draftId?:string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const { clientId,draftId } = await searchParams;
  if (demoMode) return <main className="wrap" style={{maxWidth:940}}><Link href="/admin">← Admin</Link><h1>Service report preview</h1><p className="hint">Demo preview — saving is disabled.</p><ReportForm clientId="demo" clientName="Demo client" /></main>;
  if (!clientId || !/^[0-9a-f-]{36}$/i.test(clientId)) notFound();
  const { data: client } = await supabaseAdmin().from("clients").select("id,name").eq("id", clientId).single();
  if (!client) notFound();
  const draft=draftId?await readReportDraft(draftId):null;
  if(draftId&&(!draft||draft.clientId!==clientId))notFound();
  return <main className="wrap" style={{ maxWidth: 1100 }}><Link href="/admin">← Admin</Link><div className="sec-h"><div><h1>{draft?"Edit private draft":"New service report"}</h1><p className="sub">{client.name}</p></div><span className="pill info">Private draft</span></div><ReportForm clientId={client.id} clientName={client.name} initial={draft?{...await draftPresentation(draft),id:draft.id}:undefined} /></main>;
}
