import "server-only";
import {createHash,randomBytes} from "node:crypto";
import {demoMode} from "./config";
import {supabaseAdmin} from "./supabase/admin";
import {CLIENT_PORTAL_ORIGIN} from "./client-origin";
export const monthKey=(date=new Date())=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Chicago",year:"numeric",month:"2-digit"}).format(date).replace(/[^0-9]/g,"");
export const isSurveyToken=(token:string)=>/^[A-Za-z0-9_-]{43}$/.test(token);
export const invitationPath=(token:string)=>`nps-invitations/${createHash("sha256").update(token).digest("hex")}.json`;
export type Invitation={clientId:string;name:string;email:string;month:string;expiresAt:number};
export function surveyOrigin(){return process.env.VERCEL_ENV==="preview"&&process.env.VERCEL_URL?`https://${process.env.VERCEL_URL}`:CLIENT_PORTAL_ORIGIN;}
export async function createInvitation(invitation:Invitation){
  const token=randomBytes(32).toString("base64url");
  const {error}=await supabaseAdmin().storage.from("visit-photos").upload(invitationPath(token),Buffer.from(JSON.stringify(invitation)),{contentType:"application/json",upsert:false});
  if(error)throw new Error("Unable to create a private survey link.");
  return token;
}
export async function readInvitation(token:string):Promise<Invitation|null>{
  if(demoMode||process.env.VERCEL_ENV!=="production"||!isSurveyToken(token))return null;
  const {data,error}=await supabaseAdmin().storage.from("visit-photos").download(invitationPath(token));
  if(error||!data)return null;
  try {const inv=JSON.parse(await data.text()) as Invitation;return inv.expiresAt>Date.now()&&inv.clientId&&inv.email&&/^\d{6}$/.test(inv.month)?inv:null;}catch{return null;}
}
