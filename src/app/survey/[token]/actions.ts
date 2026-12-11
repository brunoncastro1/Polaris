"use server";
import {createHash} from "node:crypto";
import {readInvitation} from "@/lib/nps-invitations";
import {validNps} from "@/lib/product-catalog";
import {supabaseAdmin} from "@/lib/supabase/admin";
import {sendFeedbackAlert} from "@/lib/feedback-alert";
type State={error?:string;success?:boolean;message?:string};
export async function saveNps(_:State,form:FormData):Promise<State>{
  const raw=String(form.get("score")??""),comment=String(form.get("comment")??"").trim(),token=String(form.get("token")??"");
  if(!validNps(raw)||comment.length>1000)return {error:"Choose a score from 0 to 10 and keep your comment short."};
  if(token==="demo")return {success:true,message:"Thanks! This is a demo. No rating or notification was sent."};
  const invite=await readInvitation(token);
  if(!invite)return {error:"This survey invitation is invalid or expired. Please contact Polaris."};
  const score=Number(raw),now=new Date();
  const id=createHash("sha256").update(`nps:${invite.clientId}:${invite.email.toLowerCase()}:${invite.month}`).digest("hex");
  const feedback={id,clientId:invite.clientId,email:invite.email,name:invite.name,kind:"nps",score,area:"",message:comment,followup:score<=6,status:"new",createdAt:now.toISOString(),source:"nps_survey"};
  const {error}=await supabaseAdmin().storage.from("visit-photos").upload(`client-feedback/${invite.clientId}/${id}.json`,Buffer.from(JSON.stringify(feedback)),{contentType:"application/json",upsert:false});
  if(error){if(String(error.statusCode)==="409"||/already exists|duplicate/i.test(error.message))return {success:true,message:"Thank you — your rating for this survey is already recorded."};return {error:"Your rating could not be saved. Please try again."};}
  await sendFeedbackAlert({id,clientId:invite.clientId,name:invite.name,email:invite.email,kind:score<=6?"attention":"nps",satisfaction:`NPS ${score}/10`,message:comment||"No additional comment.",followup:score<=6,source:"nps_survey"});
  return {success:true,message:"Thank you. Your rating has been recorded privately."};
}
