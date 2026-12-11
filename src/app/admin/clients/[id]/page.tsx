import SurveyInvitation from "./SurveyInvitation";
import ProductForm from "./ProductForm";
import {readClientProducts} from "@/lib/client-products";
import Link from 'next/link';
import {redirect,notFound} from 'next/navigation';
import {isAdmin} from '@/lib/admin';
import {supabaseAdmin} from '@/lib/supabase/admin';
import {readClientContract} from '@/lib/client-contract';
import {validReportId,readReportDraft,draftPresentation} from '@/lib/report-drafts';
import {fmtDate,money} from '@/lib/format';
import ContractForm from './ContractForm';
export const dynamic='force-dynamic';
export default async function ClientWorkspace({params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())redirect('/admin');const {id}=await params;if(!validReportId(id))notFound();const db=supabaseAdmin();
 const {data:client}=await db.from('clients').select('*').eq('id',id).maybeSingle();if(!client)notFound();
 const [contract,{data:visits},{data:invoices},{data:files}]=await Promise.all([readClientContract(id),db.from('visits').select('id,title,starts_at,status').eq('client_id',id).order('starts_at',{ascending:false}),db.from('invoices').select('id,number,total,balance,status').eq('client_id',id),db.storage.from('visit-photos').list('admin-drafts',{limit:1000})]);
 const drafts=(await Promise.all((files??[]).filter(f=>f.name.endsWith('.json')).map(f=>readReportDraft(f.name.slice(0,-5))))).filter(d=>d?.clientId===id);
 const previews=await Promise.all(drafts.map(async d=>({draft:d!,report:await draftPresentation(d!)})));
 return <main className="wrap"><Link href="/admin">← All clients</Link><div className="sec-h"><div><h1>{client.name}</h1><p>{client.contact_name} · {client.email}</p><p className="sub">{client.address}</p></div><span className="pill warn">Private owner workspace</span></div><div className="grid3"><div className="panel"><div className="k">Monthly contract</div><div className="v">{contract?.amount!=null?money(contract.amount):'Pending'}</div><p className="hint">{contract?.confirmed?'Verified agreement':'Needs confirmation'}</p></div><div className="panel"><div className="k">Reports awaiting review</div><div className="v">{drafts.length}</div></div><div className="panel"><div className="k">Open invoice balance</div><div className="v">{money((invoices??[]).reduce((s,i)=>s+Number(i.balance),0))}</div></div></div><ContractForm id={id} contract={contract}/><ProductForm id={id} products={await readClientProducts(id)}/><SurveyInvitation id={id}/><div className="sec-h"><h2>Reports & photos</h2><Link className="btn" href={`/admin/reports/new?clientId=${id}`}>New private report</Link></div>{previews.map(({draft,report})=><div className="panel" key={draft.id}><h3><Link href={`/admin/reports/drafts/${draft.id}`}>{draft.title}</Link></h3><p>{draft.date} · {draft.team||'Team not recorded'} · {report.photos.length} photos</p><p>{draft.summary}</p><div style={{display:'flex',gap:12,overflowX:'auto'}}>{report.photos.slice(0,4).map((p,i)=><img key={i} src={p.url} alt={p.caption} style={{width:140,height:160,objectFit:'cover',borderRadius:10}}/>)}</div><p><Link href={`/admin/reports/new?clientId=${id}&copyId=${draft.id}`}>Use structure for next visit</Link> · <Link href={`/admin/reports/drafts/${draft.id}/email`}>Review email & release</Link></p><p className="hint">Private draft · not released to client</p></div>)}<div className="panel"><h2>Service history</h2>{(visits??[]).map(v=><p key={v.id}><Link href={`/admin/reports/${v.id}`}>{v.title||'Cleaning visit'}</Link> · {fmtDate(v.starts_at)} · {v.status}</p>)}{!visits?.length&&<p className="hint">No released service reports yet.</p>}</div><div className="panel"><h2>Billing</h2>{(invoices??[]).map(i=><p key={i.id}>{i.number} · {money(Number(i.total))} · {i.status}</p>)}{!invoices?.length&&<p className="hint">No invoices recorded. Contract amounts are not invoices.</p>}</div></main>;
}
