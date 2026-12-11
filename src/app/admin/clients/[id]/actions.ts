'use server';
import {isAdmin} from '@/lib/admin';
import {supabaseAdmin} from '@/lib/supabase/admin';
import {validReportId} from '@/lib/report-drafts';
import {revalidatePath} from 'next/cache';
import type {ClientContract} from '@/lib/client-contract';
export async function saveContract(_: {error?:string;message?:string},form:FormData):Promise<{error?:string;message?:string}>{
 if(!await isAdmin())return {error:'Sign in again.'};
 const text=(k:string)=>String(form.get(k)??'').trim();const id=text('clientId');
 if(!validReportId(id))return {error:'Invalid client.'};
 const amount=(k:string)=>text(k)===''?null:Number(text(k));
 const base=amount('amount'),optional=amount('optionalAmount');
 if([base,optional].some(n=>n!==null&&(!Number.isFinite(n)||n<0||n>1000000)))return {error:'Enter valid amounts.'};
 if(['frequency','scope','optionalScope','notes'].some(k=>text(k).length>6000))return {error:'Please shorten the details.'};
 const db=supabaseAdmin();const {data:client}=await db.from('clients').select('id').eq('id',id).maybeSingle();if(!client)return {error:'Client not found.'};
 const c:ClientContract={clientId:id,amount:base,frequency:text('frequency'),optionalAmount:optional,optionalScope:text('optionalScope'),scope:text('scope'),notes:text('notes'),confirmed:form.get('confirmed')==='yes',updatedAt:new Date().toISOString()};
 const {error}=await db.storage.from('visit-photos').upload(`client-contracts/${id}.json`,Buffer.from(JSON.stringify(c)),{contentType:'application/json',upsert:true});
 if(error)return {error:'Contract details could not be saved.'};
 revalidatePath(`/admin/clients/${id}`);return {message:'Saved privately. No invoice, invitation or email was sent.'};
}

export async function saveProducts(_: {error?:string;message?:string},form:FormData):Promise<{error?:string;message?:string}>{
 if(!await isAdmin())return {error:"Sign in again."};
 const id=String(form.get("clientId")??""),text=String(form.get("products")??"");
 if(!validReportId(id)||text.length>30000)return {error:"Invalid client or catalog."};
 const db=supabaseAdmin();const {data:client}=await db.from("clients").select("id").eq("id",id).maybeSingle();if(!client)return {error:"Client not found."};
 const {parseProductCatalog}=await import("@/lib/product-catalog");
 let products;try{products=parseProductCatalog(text);}catch(e){return {error:(e as Error).message};}
 const {error}=await db.storage.from("visit-photos").upload(`client-products/${id}.json`,Buffer.from(JSON.stringify({clientId:id,products,updatedAt:new Date().toISOString()})),{contentType:"application/json",upsert:true});
 if(error)return {error:"Could not save the catalog."};
 revalidatePath(`/admin/clients/${id}`);revalidatePath("/portal/products");
 return {message:"Confirmed products saved. No email sent."};
}

export async function prepareNpsInvitation(_: {error?:string;url?:string},form:FormData):Promise<{error?:string;url?:string}>{
 if(!await isAdmin())return {error:"Sign in again."};
 const id=String(form.get("clientId")??"");
 if(!validReportId(id))return {error:"Invalid client."};
 if(process.env.VERCEL_ENV!=="production")return {url:"/survey/demo"};
 const {data:client}=await supabaseAdmin().from("clients").select("id,contact_name,email").eq("id",id).maybeSingle();
 if(!client?.email||!/^\S+@\S+\.\S+$/.test(client.email))return {error:"Confirm the client's email address first."};
 const {createInvitation,monthKey,surveyOrigin}=await import("@/lib/nps-invitations");
 try{const token=await createInvitation({clientId:client.id,name:client.contact_name||"",email:client.email,month:monthKey(),expiresAt:Date.now()+30*24*60*60*1000});return {url:`${surveyOrigin()}/survey/${token}`};}catch{return {error:"Could not prepare the private invitation."};}
}
