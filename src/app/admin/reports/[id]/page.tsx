import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { fmtDate } from "@/lib/format";
import BeforeAfter from "@/components/BeforeAfter";
import type { Photo } from "@/lib/types";
import ServiceReport,{type ReportContent} from "@/components/ServiceReport";

export const dynamic = "force-dynamic";
export default async function Report({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = supabaseAdmin();
  const { data:v } = await db.from("visits").select("*,clients(name),visit_photos(*)").eq("id",id).single();
  if (!v) notFound();
  const photos: Photo[] = [];
  for (const p of (v.visit_photos ?? []).sort((a: {storage_path:string},b: {storage_path:string})=>a.storage_path.localeCompare(b.storage_path))) {
    const { data } = await db.storage.from("visit-photos").createSignedUrl(p.storage_path,3600);
    if (data) photos.push({kind:p.kind,room:p.room,url:data.signedUrl});
  }
  let details:Partial<ReportContent>={};
  if(String(v.jobber_visit_id??'').startsWith('manual:')){const {data}=await db.storage.from('visit-photos').download(`published-reports/${id}.json`);if(data)try{const r=JSON.parse(await data.text());if(r.id===id&&r.clientId===v.client_id)details={title:r.title,date:r.date,site:r.site,address:r.address,summary:r.summary,tasks:r.tasks,materials:r.materials,methods:r.methods};}catch{}}
  return <main className="wrap report-wrap"><div className="report-toolbar"><Link href="/admin">← Admin</Link><span>{v.email_sent_at?'Visit email sent':'No visit email sent'}</span></div><ServiceReport report={{title:v.title||'Cleaning Service',date:v.starts_at,site:v.site_name||v.clients?.name||'Service location',address:v.site_address||'',summary:v.team_note||'The service details and photos recorded for this visit are presented below.',tasks:Array.isArray(v.tasks)?v.tasks:[],materials:[],methods:[],...details,team:v.team||'',photos:photos.map(p=>({url:p.url,caption:[p.room,p.kind==='other'?'':p.kind].filter(Boolean).join(' - ')||'Service photo'}))}}/></main>;
}
