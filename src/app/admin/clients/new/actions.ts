'use server';
import {randomUUID} from 'node:crypto';
import {redirect} from 'next/navigation';
import {isAdmin} from '@/lib/admin';
import {supabaseAdmin} from '@/lib/supabase/admin';
export async function createClient(_: {error?:string},form:FormData):Promise<{error?:string}>{
 if(!await isAdmin())return {error:'Sign in again.'};
 const text=(k:string)=>String(form.get(k)??'').trim();
 const name=text('name'),contact=text('contact'),email=text('email').toLowerCase(),address=text('address'),phone=text('phone');
 if(!name||name.length>200||!contact||contact.length>200||! /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||email.length>254||address.length>500||phone.length>80)return {error:'Check company, contact, email and address.'};
 const db=supabaseAdmin();const {data:matches,error:lookup}=await db.from('clients').select('id').ilike('email',email);if(lookup)return {error:'Could not check existing clients.'};if(matches?.length)return {error:'A client already uses this email. Open the existing client to avoid a duplicate.'};
 const id=randomUUID();const {error}=await db.from('clients').insert({id,jobber_client_id:`manual:${id}`,name,contact_name:contact,email,address,phone});if(error)return {error:'Could not create client.'};
 const {error:ce}=await db.from('client_users').insert({client_id:id,name:contact,email});if(ce){await db.from('clients').delete().eq('id',id);return {error:'Contact could not be saved. No invitation was sent.'};}
 redirect(`/admin/clients/${id}`);
}
