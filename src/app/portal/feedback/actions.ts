"use server";
import {supabaseServer} from "@/lib/supabase/server";
import {supabaseAdmin} from "@/lib/supabase/admin";
import {demoMode} from "@/lib/config";
import {validReportId} from "@/lib/report-drafts";
import {sendFeedbackAlert} from "@/lib/feedback-alert";
type State={error?:string;success?:boolean;reference?:string};
export async function saveFeedback(_:State,form:FormData):Promise<State>{
  const text=(k:string)=>String(form.get(k)??"").trim();
  const id=text("submissionId"),visitId=text("visitId"),kind=text("kind"),area=text("area"),message=text("message"),followup=text("followup");
  if(!validReportId(id)||(visitId&&!validReportId(visitId))||!["compliment","attention","touchup","question"].includes(kind)||area.length>160||message.length<3||message.length>5000||!["yes","no"].includes(followup))return {error:"Check the feedback fields."};
  if(demoMode)return {success:true,reference:"Demo preview - not submitted"};
  const db=await supabaseServer();const {data:{user}}=await db.auth.getUser();if(!user)return {error:"Sign in again to send feedback."};
  let clientId:string|undefined;
  if(visitId){const {data:v}=await db.from("visits").select("client_id").eq("id",visitId).eq("status","completed").single();clientId=v?.client_id;if(!clientId)return {error:"Choose a visit belonging to your account."};}
  const query=db.from("client_users").select("client_id,name").eq("auth_user_id",user.id);
  const {data:member}=await (clientId?query.eq("client_id",clientId):query).limit(1).maybeSingle();
  if(!member)return {error:"Your account has no client profile. Please contact Polaris."};
  const feedback={id,clientId:member.client_id,userId:user.id,email:user.email,name:member.name,visitId:visitId||null,kind,area,message,followup:followup==="yes",status:"new",createdAt:new Date().toISOString()};
  const {error}=await supabaseAdmin().storage.from("visit-photos").upload(`client-feedback/${member.client_id}/${id}.json`,Buffer.from(JSON.stringify(feedback)),{contentType:"application/json",upsert:false});
  if(error&&String(error.statusCode)!=="409")return {error:"Your feedback could not be saved. Please try again or call Polaris."};
  await sendFeedbackAlert({id,clientId:member.client_id,name:member.name,email:user.email,kind,area,message,followup:feedback.followup,source:"portal"});
  return {success:true,reference:id.slice(0,8).toUpperCase()};
}

type NpsState={error?:string;success?:boolean;message?:string};
export async function saveNps(_:NpsState,form:FormData):Promise<NpsState>{
  const raw=String(form.get("score")??""),comment=String(form.get("comment")??"").trim();
  const {validNps}=await import("@/lib/product-catalog");
  if(!validNps(raw)||comment.length>1000)return {error:"Choose a score from 0 to 10 and keep your comment short."};
  if(demoMode)return {success:true,message:"Thanks! This was a demo; no rating was submitted."};
  const db=await supabaseServer();const {data:{user}}=await db.auth.getUser();
  if(!user)return {error:"Please sign in again."};
  const {data:member}=await db.from("client_users").select("client_id,name").eq("auth_user_id",user.id).limit(1).maybeSingle();
  if(!member)return {error:"Your client profile is unavailable."};
  const score=Number(raw),now=new Date();
  const month=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Chicago",year:"numeric",month:"2-digit"}).format(now).replace(/[^0-9]/g,"");
  const {createHash}=await import("node:crypto");
  const id=createHash("sha256").update(`nps:${member.client_id}:${user.id}:${month}`).digest("hex");
  const feedback={id,clientId:member.client_id,userId:user.id,email:user.email,name:member.name,kind:"nps",score,area:"",message:comment,followup:score<=6,status:"new",createdAt:now.toISOString()};
  const {error}=await supabaseAdmin().storage.from("visit-photos").upload(`client-feedback/${member.client_id}/${id}.json`,Buffer.from(JSON.stringify(feedback)),{contentType:"application/json",upsert:false});
  if(error){if(String(error.statusCode)==="409")return {success:true,message:"Thank you — your rating for this month is already recorded."};return {error:"Your rating could not be saved. Please try again."};}
  await sendFeedbackAlert({id,clientId:member.client_id,name:member.name,email:user.email,kind:score<=6?"attention":"nps",satisfaction:`NPS ${score}/10`,message:comment||"No additional comment.",followup:score<=6,source:"portal"});
  return {success:true,message:"Thank you. Your rating has been recorded privately."};
}
