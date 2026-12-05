"use server";
import {supabaseAdmin} from "@/lib/supabase/admin";
import {validReportId} from "@/lib/report-drafts";
import {validFeedbackToken} from "@/lib/public-feedback";
import {sendFeedbackAlert} from "@/lib/feedback-alert";
type State={error?:string;success?:boolean;reference?:string};
export async function submitPublicFeedback(_:State,form:FormData):Promise<State>{
  const text=(k:string)=>String(form.get(k)??"").trim();
  const clientId=text("clientId"),id=text("submissionId"),satisfaction=text("satisfaction"),positive=text("positive"),improvements=text("improvements"),area=text("area"),name=text("name"),email=text("email"),followup=text("followup");
  if(text("website"))return {error:"Please refresh the page and try again."};
  if(!validReportId(clientId)||!validReportId(id)||!validFeedbackToken(clientId,text("expires"),text("token")))return {error:"Please refresh the feedback page and try again."};
  if(!["very_satisfied","satisfied","needs_attention","not_satisfied"].includes(satisfaction)||positive.length>2000||improvements.length>3000||area.length>160||name.length>160||email.length>254||(email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))||!["yes","no"].includes(followup))return {error:"Check the feedback fields."};
  const db=supabaseAdmin();const {data:client}=await db.from("clients").select("id").eq("id",clientId).single();if(!client)return {error:"This feedback link is unavailable."};
  const message=[`Satisfaction: ${satisfaction.replace(/_/g," ")}`,positive?`What went well: ${positive}`:"",improvements?`Improvement requested: ${improvements}`:""].filter(Boolean).join("\n\n");
  const feedback={id,clientId,userId:null,email,name:name||"Client QR feedback",visitId:null,kind:["needs_attention","not_satisfied"].includes(satisfaction)?"attention":"compliment",satisfaction,area,message,followup:followup==="yes",status:"new",source:"public_qr",createdAt:new Date().toISOString()};
  const {error}=await db.storage.from("visit-photos").upload(`client-feedback/${clientId}/${id}.json`,Buffer.from(JSON.stringify(feedback)),{contentType:"application/json",upsert:false});
  if(error&&String(error.statusCode)!=="409")return {error:"Your feedback could not be saved. Please try again or call Polaris."};
  await sendFeedbackAlert({id,clientId,name,email,kind:feedback.kind,satisfaction,area,message,followup:feedback.followup,source:"public_qr"});
  return {success:true,reference:id.slice(0,8).toUpperCase()};
}
