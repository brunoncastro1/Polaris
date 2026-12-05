import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { readReportDraft } from "@/lib/report-drafts";
export const dynamic="force-dynamic";
export default async function Drafts(){
  if(!(await isAdmin()))redirect("/admin");
  const {data}=await supabaseAdmin().storage.from("visit-photos").list("admin-drafts",{limit:100,sortBy:{column:"updated_at",order:"desc"}});
  const drafts=(await Promise.all((data??[]).filter(f=>f.name.endsWith(".json")).map(f=>readReportDraft(f.name.slice(0,-5))))).filter(Boolean);
  return <main className="wrap"><Link href="/admin">← Admin</Link><h1>Private service report drafts</h1><p className="hint">These reports are not in the client portal and no notifications have been sent.</p><div className="visits">{drafts.map(d=>d&&<Link className="panel" href={`/admin/reports/drafts/${d.id}`} key={d.id}><b>{d.site} · {d.title}</b><p>{d.date} · {d.photos.length} photos</p></Link>)}</div></main>;
}
