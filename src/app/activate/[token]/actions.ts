"use server";
import {redirect} from "next/navigation";
import {redeemClientActivation} from "@/lib/portal-activation";
export async function activateAccess(_: {error?:string},form:FormData):Promise<{error?:string}>{
  const password=String(form.get("password")??"");
  if(password.length<8||password.length>128)return {error:"Use a password between 8 and 128 characters."};
  if(password!==String(form.get("confirm")??""))return {error:"The passwords do not match."};
  let next:string;try{next=await redeemClientActivation(String(form.get("token")??""),password);}catch(e){return {error:(e as Error).message};}
  redirect(next);
}
