import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Logo from "@/components/Logo";
import PortalOverview from "@/components/PortalOverview";
import Tabs from "@/components/Tabs";
import { isAdmin } from "@/lib/admin";
import { brand } from "@/lib/config";
import { getAdminPortalPreview } from "@/lib/data";
import { validReportId } from "@/lib/report-drafts";

export default async function ClientPortalPreview({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const { id } = await params;
  if (!validReportId(id)) notFound();
  const data = await getAdminPortalPreview(id);
  if (!data) notFound();

  return <>
    <div className="demo-bar">Private preview of the client overview · <Link href={`/admin/clients/${id}`}>Back to client admin</Link></div>
    <header className="top"><div className="wrap">
      <Logo />
      <div className="who"><span>{data.client.contactName} · {data.client.name}</span></div>
    </div></header>
    <Tabs preview />
    <main className="wrap"><PortalOverview data={data} preview /></main>
    <footer className="foot wrap">
      {brand.name}{brand.phone && <> · {brand.phone}</>}{brand.email && <> · {brand.email}</>}
      {" · "}Questions about a visit? Contact us anytime.
    </footer>
  </>;
}
