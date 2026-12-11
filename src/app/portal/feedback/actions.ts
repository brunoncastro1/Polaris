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
