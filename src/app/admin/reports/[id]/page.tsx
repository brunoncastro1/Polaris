import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { fmtDate } from "@/lib/format";
import BeforeAfter from "@/components/BeforeAfter";
import type { Photo } from "@/lib/types";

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
  return <main className="wrap" style={{ maxWidth: 1000 }}><Link href="/admin">← Admin</Link><div className="sec-h"><div><p className="k">{v.clients?.name} · {fmtDate(v.starts_at,{month:"long",day:"numeric",year:"numeric"})}</p><h1>{v.title}</h1><p className="sub">{v.site_name} · {v.site_address}</p></div><span className="pill ok">Saved to client portal</span></div><div className="panel"><h2>Service summary</h2><p style={{whiteSpace:"pre-line"}}>{v.team_note}</p><h2>Scope completed</h2><ul className="checklist">{(Array.isArray(v.tasks)?v.tasks:[]).map((t:string,i:number)=><li key={i}>{t}</li>)}</ul></div><div className="panel"><h2>Service photo record · {photos.length} photos</h2><BeforeAfter photos={photos}/></div><p className="hint">{v.email_sent_at ? "A visit email has been sent." : "No visit email has been sent. Client invitations are managed separately in Admin."}</p></main>;
}
