import "server-only";
import { supabaseAdmin } from "./supabase/admin";
import type { ReportContent } from "@/components/ServiceReport";
export type ReportDraft = Omit<ReportContent,"photos"> & { id:string; clientId:string; updatedAt:string; photos:{path:string;caption:string}[] };
export const validReportId=(id:string)=>/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id);
export async function readReportDraft(id:string):Promise<ReportDraft|null> {
  if(!validReportId(id)) return null;
  const {data,error}=await supabaseAdmin().storage.from("visit-photos").download(`admin-drafts/${id}.json`);
  if(error||!data)return null;
  try {const draft=JSON.parse(await data.text()) as ReportDraft; return draft.id===id&&validReportId(draft.clientId)?draft:null;} catch{return null;}
}
export async function draftPresentation(draft:ReportDraft):Promise<ReportContent> {
  const bucket=supabaseAdmin().storage.from("visit-photos");
  const photos=await Promise.all(draft.photos.filter(p=>p.path.startsWith(`admin-draft-photos/${draft.id}/`)).map(async p=>{const {data}=await bucket.createSignedUrl(p.path,3600);return data?{url:data.signedUrl,caption:p.caption}:null;}));
  return {...draft,photos:photos.filter((p):p is {url:string;caption:string}=>Boolean(p))};
}
