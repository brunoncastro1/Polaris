import Link from "next/link";
import { redirect,notFound } from "next/navigation";
import { isAdmin } from "@/lib/admin";
import { readReportDraft,draftPresentation } from "@/lib/report-drafts";
import ServiceReport from "@/components/ServiceReport";
export const dynamic="force-dynamic";
export default async function Draft({params}:{params:Promise<{id:string}>}) {
  if(!(await isAdmin()))redirect("/admin");
  const {id}=await params;const draft=await readReportDraft(id);if(!draft)notFound();
  return <main className="wrap report-wrap"><div className="report-toolbar"><Link href="/admin">← Admin</Link><Link href={`/admin/reports/new?clientId=${draft.clientId}&draftId=${id}`}>Edit private draft</Link><Link href={`/admin/reports/drafts/${id}/email`}>Preview welcome email</Link><span>Saved privately · no client notification</span></div><ServiceReport report={await draftPresentation(draft)} draft/></main>;
}
