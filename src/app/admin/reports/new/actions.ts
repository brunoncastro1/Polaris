"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin";
import { demoMode } from "@/lib/config";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { readReportDraft, type ReportDraft } from "@/lib/report-drafts";
import { randomUUID } from "node:crypto";

type State = { error?: string };
export async function saveReport(_: State, form: FormData): Promise<State> {
  if (!(await isAdmin())) return { error: "Sign in again before saving." };
  if (demoMode) return { error: "Service reports require the live database." };
  const text = (k: string) => String(form.get(k) ?? "").trim();
  const clientId = text("clientId"), id = text("reportId"), title = text("title"), date = text("date"), site = text("site"), address = text("address"), summary = text("summary");
  const tasks = text("tasks").split("\n").map(x=>x.trim()).filter(Boolean);
  const draftOnly=text("mode")==="draft";
  const team=text("team");if(team.length>200)return {error:"Keep the service team under 200 characters."};
  const materials=text("materials").split("\n").map(x=>x.trim()).filter(Boolean);
  const methods=text("methods").split("\n").map(x=>x.trim()).filter(Boolean);
  const captions=text("captions").split("\n").map(x=>x.trim());
  if(materials.length>30||methods.length>30||text("materials").length>6000||text("methods").length>6000||text("captions").length>3000)return {error:"Keep materials, methods and captions within the report limits."};
  if (![clientId,id].every(x=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x))) return { error: "Invalid report or client." };
  const serviceDate = new Date(`${date}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(+serviceDate) || serviceDate.toISOString().slice(0,10)!==date) return { error: "Enter a valid service date." };
  if (!title || title.length>160 || !site || site.length>160 || address.length>300 || !summary || summary.length>3000 || !tasks.length || tasks.length>60 || tasks.some(x=>x.length>1000) || text("tasks").length>12000) return { error: "Check the report fields and completed work." };
  const files = form.getAll("photos").filter((f): f is File=>f instanceof File && f.size>0);
  if (files.length>10 || files.some(f=>f.size>5*1024*1024) || files.reduce((s,f)=>s+f.size,0)>20*1024*1024) return { error: "Use up to 10 photos, 5 MB each and 20 MB total." };
  const images: { bytes: Buffer; extension: string; type: string }[] = [];
  for (const file of files) {
    const b = Buffer.from(await file.arrayBuffer());
    const extension = b[0]===0xff && b[1]===0xd8 && b[2]===0xff ? "jpg" : b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? "png" : b.toString("ascii",0,4)==="RIFF" && b.toString("ascii",8,12)==="WEBP" ? "webp" : null;
    if (!extension) return { error: "Photos must be genuine JPEG, PNG or WebP images." };
    images.push({ bytes:b, extension, type:extension==="jpg" ? "image/jpeg" : `image/${extension}` });
  }
  const db = supabaseAdmin();
  const { data: client, error: ce } = await db.from("clients").select("id").eq("id",clientId).single();
  if (ce || !client) return { error: "Client not found." };
  const previous=draftOnly?await readReportDraft(id):null;
  if(previous&&previous.clientId!==clientId)return {error:"Draft belongs to a different client."};
  const { data: existing } = await db.from("visits").select("id,client_id").eq("id",id).maybeSingle();
  if (existing) return { error: "This report has already been saved. Return to Admin to open it." };
  const paths: string[] = [];
  let inserted = false;
  try {
    for (let i=0; i<images.length; i++) {
      const image = images[i], path = draftOnly ? `admin-draft-photos/${id}/${randomUUID()}/${String(i+1).padStart(2,"0")}.${image.extension}` : `${clientId}/${id}/${String(i+1).padStart(2,"0")}.${image.extension}`;
      const { error } = await db.storage.from("visit-photos").upload(path,image.bytes,{contentType:image.type,upsert:false});
      if (error) throw error;
      paths.push(path);
    }
    if(draftOnly){
      const photos=paths.length?paths.map((path,i)=>({path,caption:captions[i]||`Service photo ${i+1}`})):(previous?.photos??[]).map((p,i)=>({...p,caption:captions[i]||p.caption}));
      const draft:ReportDraft={id,clientId,title,date,site,address,summary,tasks,materials,methods,photos,team,updatedAt:new Date().toISOString()};
      const {error}=await db.storage.from("visit-photos").upload(`admin-drafts/${id}.json`,Buffer.from(JSON.stringify(draft)),{contentType:"application/json",upsert:true});
      if(error)throw error;
    }else{
    const { error } = await db.from("visits").insert({id,client_id:clientId,jobber_visit_id:`manual:${id}`,title,site_name:site,site_address:address || null,status:"completed",starts_at:serviceDate.toISOString(),clock_in:null,clock_out:null,team:"Polaris Pro Clean",tasks,team_note:summary});
    if (error) throw error;
    inserted=true;
    if (paths.length) {
      const { error: pe } = await db.from("visit_photos").insert(paths.map((path,i)=>({visit_id:id,kind:"other",room:`Service photo ${i+1}`,storage_path:path})));
      if (pe) throw pe;
    }
    }
  } catch (error) {
    if (inserted) await db.from("visits").delete().eq("id",id);
    if (paths.length) await db.storage.from("visit-photos").remove(paths);
    console.error("admin: service report save failed", error);
    return { error: "The report could not be saved. Check storage/database configuration and try again." };
  }
  // Sending a client message is a separate, explicit admin action.
  revalidatePath("/admin"); revalidatePath("/portal", "layout");
  redirect(draftOnly?`/admin/reports/drafts/${id}`:`/admin/reports/${id}`);
}
