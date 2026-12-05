import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { demoMode } from "@/lib/config";
import { supabaseAdmin } from "@/lib/supabase/admin";
import ReportForm from "./ReportForm";
import {readReportDraft,draftPresentation} from "@/lib/report-drafts";

export const dynamic = "force-dynamic";
export default async function NewReport({ searchParams }: { searchParams: Promise<{ clientId?: string; draftId?:string;copyId?:string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const { clientId,draftId,copyId } = await searchParams;
  if (demoMode) return <main className="wrap" style={{maxWidth:940}}><Link href="/admin">← Admin</Link><h1>Service report preview</h1><p className="hint">Demo preview — saving is disabled.</p><ReportForm clientId="demo" clientName="Demo client" /></main>;
  if (!clientId || !/^[0-9a-f-]{36}$/i.test(clientId)) notFound();
  const { data: client } = await supabaseAdmin().from("clients").select("id,name").eq("id", clientId).single();
  if (!client) notFound();
  const draft=draftId?await readReportDraft(draftId):null;
  if(draftId&&(!draft||draft.clientId!==clientId))notFound();
  const source=copyId?await readReportDraft(copyId):null;
  if(copyId&&(!source||source.clientId!==clientId))notFound();
  if(source)return <main className="wrap" style={{maxWidth:1100}}><Link href={`/admin/clients/${clientId}`}>← Client workspace</Link><h1>Prepare next service</h1><p className="hint">Building and team reused. Enter the actual date, work completed and new photos. Previous work is shown below as a reference only.</p><details className="panel"><summary>Previous scope — reference, not proof of completed work</summary><ul>{source.tasks.map(t=><li key={t}>{t}</li>)}</ul></details><ReportForm clientId={clientId} clientName={client.name} initial={{id:crypto.randomUUID(),title:'Weekly Cleaning Service',date:'',site:source.site,address:source.address,team:source.team,summary:'',tasks:[],materials:[],methods:[],photos:[]}}/></main>;
  return <main className="wrap" style={{ maxWidth: 1100 }}><Link href="/admin">← Admin</Link><div className="sec-h"><div><h1>{draft?"Edit private draft":"New service report"}</h1><p className="sub">{client.name}</p></div><span className="pill info">Private draft</span></div><ReportForm clientId={client.id} clientName={client.name} initial={draft?{...await draftPresentation(draft),id:draft.id}:undefined} /></main>;
}
