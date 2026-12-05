import Link from "next/link";
import {redirect} from "next/navigation";
import {isAdmin} from "@/lib/admin";
import {supabaseAdmin} from "@/lib/supabase/admin";
import {fmtDate} from "@/lib/format";
export const dynamic="force-dynamic";
type Feedback={id:string;createdAt:string;name:string;email:string;kind:string;area:string;message:string;followup:boolean;status:string};
export default async function Inbox(){
  if(!(await isAdmin()))redirect("/admin");
  const db=supabaseAdmin(),bucket=db.storage.from("visit-photos");
  const {data:clients}=await db.from("clients").select("id,name");
  const groups=await Promise.all((clients??[]).map(async client=>{const {data}=await bucket.list(`client-feedback/${client.id}`,{limit:100,sortBy:{column:"created_at",order:"desc"}});const items=await Promise.all((data??[]).filter(x=>x.name.endsWith(".json")).map(async f=>{const {data}=await bucket.download(`client-feedback/${client.id}/${f.name}`);if(!data)return null;try{return JSON.parse(await data.text()) as Feedback}catch{return null}}));return {client,items:items.filter((f):f is Feedback=>Boolean(f))}}));
  return <main className="wrap"><Link href="/admin">← Admin</Link><h1>Client feedback</h1><p className="sub">Private notes and requests submitted through the client portal.</p>{groups.flatMap(g=>g.items.map(f=><article key={f.id} className="panel" style={{marginTop:16}}><div className="sec-h"><h2>{g.client.name}</h2><span className="pill warn">{f.status}</span></div><p className="sub">{fmtDate(f.createdAt)} · {f.name||f.email} · {f.kind}</p>{f.area&&<p><b>Area:</b> {f.area}</p>}<p style={{whiteSpace:"pre-line"}}>{f.message}</p><p className="hint">{f.followup?"Client requested follow-up":"No follow-up requested"}</p></article>))}{!groups.some(g=>g.items.length)&&<div className="panel empty">No client feedback received yet.</div>}</main>;
}
