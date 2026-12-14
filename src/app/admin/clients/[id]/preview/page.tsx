import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Logo from "@/components/Logo";
import PortalOverview from "@/components/PortalOverview";
import PortalVisits from "@/components/PortalVisits";
import Tabs from "@/components/Tabs";
import { isAdmin } from "@/lib/admin";
import { brand } from "@/lib/config";
import { getAdminPortalPreview } from "@/lib/data";
import { validReportId } from "@/lib/report-drafts";

export default async function ClientPortalPreview({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const { id } = await params;
  if (!validReportId(id)) notFound();
  const data = await getAdminPortalPreview(id);
  if (!data) notFound();
  const showVisits = (await searchParams).tab === "visits";

  return <>
    <div className="demo-bar">Private preview of the client overview · <Link href={`/admin/clients/${id}`}>Back to client admin</Link></div>
    <header className="top"><div className="wrap">
      <Logo />
      <div className="who"><span>{data.client.contactName} · {data.client.name}</span></div>
    </div></header>
    <Tabs preview={{ href: `/admin/clients/${id}/preview`, visits: showVisits }} />
    <main className="wrap">{showVisits ? <PortalVisits data={data} preview /> : <PortalOverview data={data} preview />}</main>
    <footer className="foot wrap">
      {brand.name}{brand.phone && <> · {brand.phone}</>}{brand.email && <> · {brand.email}</>}
      {" · "}Questions about a visit? Contact us anytime.
    </footer>
  </>;
}
