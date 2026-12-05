import "server-only";
import {supabaseAdmin} from "./supabase/admin";
import {supabaseServer} from "./supabase/server";
import {activationDigest,newActivation,activationIsCurrent} from "./activation-core";
import {clientUrl} from "./client-origin";
type Activation={hash:string;contactId:string;clientId:string;email:string;name:string|null;visitId:string;issuedAt:string;expiresAt:string};
async function jsonFile<T>(path:string):Promise<T|null>{const {data}=await supabaseAdmin().storage.from("visit-photos").download(path);if(!data)return null;try{return JSON.parse(await data.text()) as T}catch{return null}}

/** Do not call from previews or tests. Caller must have approved the exact recipient and release. */
export async function issueClientActivation(contactId:string,visitId:string){
  const db=supabaseAdmin();
  const {data:contact}=await db.from("client_users").select("id,client_id,email,name").eq("id",contactId).single();
  const {data:visit}=await db.from("visits").select("client_id,status").eq("id",visitId).single();
  if(!contact||!visit||contact.client_id!==visit.client_id||visit.status!=="completed")throw new Error("Activation recipient does not match the approved report.");
  const issued=newActivation();const record:Activation={hash:issued.hash,contactId,clientId:contact.client_id,email:contact.email,name:contact.name,visitId,issuedAt:issued.issuedAt,expiresAt:issued.expiresAt};
  const bucket=db.storage.from("visit-photos");
  const {error}=await bucket.upload(`portal-activation/${issued.hash}.json`,Buffer.from(JSON.stringify(record)),{contentType:"application/json",upsert:false});if(error)throw error;
  const {error:currentError}=await bucket.upload(`portal-activation-current/${contactId}.json`,Buffer.from(JSON.stringify({hash:issued.hash})),{contentType:"application/json",upsert:true});if(currentError)throw currentError;
  return {url:clientUrl(`/activate/${issued.token}`),expiresAt:issued.expiresAt,deliveryKey:issued.hash};
}

/** GET is read-only: email security scanners cannot consume an invitation. */
export async function readClientActivation(token:string):Promise<Activation|null>{
  const hash=activationDigest(token);if(!hash)return null;
  const record=await jsonFile<Activation>(`portal-activation/${hash}.json`);if(!record||record.hash!==hash)return null;
  const current=await jsonFile<{hash:string}>(`portal-activation-current/${record.contactId}.json`);
  const {data:used,error}=await supabaseAdmin().storage.from("visit-photos").exists(`portal-activation-used/${hash}.json`);if(error)return null;
  return activationIsCurrent(record.expiresAt,current?.hash??"",hash,Boolean(used))?record:null;
}

export async function redeemClientActivation(token:string,password:string){
  const record=await readClientActivation(token);if(!record)throw new Error("This activation link has expired or has already been used. Contact Bruno for a new link.");
  const db=supabaseAdmin();
  const {data:contact}=await db.from("client_users").select("id,client_id,email,name,auth_user_id").eq("id",record.contactId).single();
  if(!contact||contact.client_id!==record.clientId||contact.email.toLowerCase()!==record.email.toLowerCase())throw new Error("This invitation is no longer valid. Contact Bruno for a new link.");
  let existing=contact.auth_user_id?(await db.auth.admin.getUserById(contact.auth_user_id)).data.user:null;
  if(existing&&existing.email?.toLowerCase()!==record.email.toLowerCase())throw new Error("This invitation is no longer valid.");
  if(existing?.last_sign_in_at)throw new Error("This account is already active. Please sign in or use Forgot password.");
  if(existing){
    const {data:staff,error}=await db.from("team_members").select("user_id").eq("user_id",existing.id).maybeSingle();
    if(staff||(error&&error.code!=="PGRST205"&&error.code!=="42P01"))throw new Error("Use the existing account sign-in flow for this email.");
  }
  // Storage's create-only upload is an atomic unique claim. Concurrent replays fail closed.
  const {error:claimError}=await db.storage.from("visit-photos").upload(`portal-activation-used/${record.hash}.json`,Buffer.from(JSON.stringify({usedAt:new Date().toISOString()})),{contentType:"application/json",upsert:false});
  if(claimError)throw new Error("This activation link has already been used. Contact Bruno if you need help signing in.");
  let userId=existing?.id;
  if(existing){const {error}=await db.auth.admin.updateUserById(existing.id,{password,email_confirm:true});if(error)throw new Error("Access could not be activated. Contact Bruno for a new link.");}
  else{
    const {data,error}=await db.auth.admin.createUser({email:record.email,password,email_confirm:true,user_metadata:{name:contact.name}});
    if(error||!data.user)throw new Error("This email may already have an account. Please sign in, or contact Bruno for help.");userId=data.user.id;
  }
  const {data:member,error:memberError}=await db.from("client_users").update({auth_user_id:userId,invited_at:record.issuedAt}).eq("id",record.contactId).eq("client_id",record.clientId).select("id").single();
  if(memberError||!member)throw new Error("Access could not be activated. Contact Bruno for help.");
  const {error:sessionError}=await (await supabaseServer()).auth.signInWithPassword({email:record.email,password});
  if(sessionError)throw new Error("Your password was saved. Please sign in with your email and new password.");
  return `/portal/visits/${record.visitId}`;
}
