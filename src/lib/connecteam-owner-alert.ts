import "server-only";
import {Resend} from "resend";
import type {ConnecteamEvent} from "./connecteam-event";
import {supabaseAdmin} from "./supabase/admin";
export async function alertOwnerOfClockout(event:ConnecteamEvent){
  if(process.env.PULSE_CLOCKOUT_ALERT_ENABLED!=="true"||!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM)return;
  const bucket=supabaseAdmin().storage.from("visit-photos"),key=`connecteam-alerts/${event.key}.json`;
  try{
    const {data:sent}=await bucket.exists(key);if(sent)return;
    const {data,error}=await new Resend(process.env.RESEND_API_KEY).emails.send({
      from:process.env.EMAIL_FROM,to:["bruno@polarisproclean.com"],
      subject:"Polaris Pulse | Clock-out received — review required",
      text:`A Connecteam clock-out was received for ${event.date}.\n\nThis is a private operational notice, not confirmation of completed service. Verify the correct facility, checklist, exceptions and approved photos before releasing any report.\n\nOpen the private queue: https://portal.polarisproclean.com/admin/automation\n\nNo client notification has been sent.`
    },{idempotencyKey:`pulse-clockout/${event.key}`});
    if(!error&&data?.id)await bucket.upload(key,Buffer.from(JSON.stringify({deliveryId:data.id,createdAt:new Date().toISOString()})),{contentType:"application/json",upsert:false});
  }catch{/* Receipt remains available for review even when the optional alert fails. */}
}
