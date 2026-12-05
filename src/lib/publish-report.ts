import "server-only";
import {supabaseAdmin} from "./supabase/admin";
import {readReportDraft} from "./report-drafts";

/** Called only after explicit admin approval. Drafts themselves never create client-visible rows. */
export async function publishReviewedReport(id:string){
  const draft=await readReportDraft(id);if(!draft)throw new Error("Private draft not found.");
  const db=supabaseAdmin(),bucket=db.storage.from("visit-photos");
  const {data:existing}=await db.from("visits").select("id,client_id,status").eq("id",id).maybeSingle();
  if(existing){if(existing.client_id===draft.clientId&&existing.status==="completed")return id;throw new Error("This report is already being processed. Please check its status before retrying.");}
  const paths:string[]=[];let inserted=false;
  try{
    for(let i=0;i<draft.photos.length;i++){
      const p=draft.photos[i];if(!p.path.startsWith(`admin-draft-photos/${id}/`))throw new Error("Invalid draft photo.");
      const extension=p.path.match(/\.(jpg|png|webp)$/)?.[1];if(!extension)throw new Error("Invalid photo format.");
      const path=`${draft.clientId}/${id}/${String(i+1).padStart(2,"0")}.${extension}`;
      const {error}=await bucket.copy(p.path,path);if(error)throw error;paths.push(path);
    }
    const {photos,...content}=draft;
    const {error:me}=await bucket.upload(`published-reports/${id}.json`,Buffer.from(JSON.stringify(content)),{contentType:"application/json",upsert:true});if(me)throw me;
    const {error:ve}=await db.from("visits").insert({id,client_id:draft.clientId,jobber_visit_id:`manual:${id}`,title:draft.title,site_name:draft.site,site_address:draft.address,status:"report_processing",starts_at:`${draft.date}T12:00:00Z`,clock_in:null,clock_out:null,team:draft.team||"Polaris Pro Clean",tasks:draft.tasks,team_note:draft.summary});if(ve)throw ve;inserted=true;
    if(paths.length){const {error}=await db.from("visit_photos").insert(paths.map((path,i)=>({visit_id:id,kind:"other",room:draft.photos[i].caption,storage_path:path})));if(error)throw error;}
    const {error}=await db.from("visits").update({status:"completed"}).eq("id",id);if(error)throw error;
  }catch(error){
    if(inserted)await db.from("visits").delete().eq("id",id);
    if(paths.length)await bucket.remove(paths);
    await bucket.remove([`published-reports/${id}.json`]);
    throw error;
  }
  return id;
}
