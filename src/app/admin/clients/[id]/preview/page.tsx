import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Logo from "@/components/Logo";
import PortalOverview from "@/components/PortalOverview";
import PortalVisits from "@/components/PortalVisits";
import PortalTeam from "@/components/PortalTeam";
import PortalSafety from "@/components/PortalSafety";
import Tabs, { type PreviewTab } from "@/components/Tabs";
import PortalBilling from "@/components/PortalBilling";
import PortalAccount from "@/components/PortalAccount";
import PortalProducts from "@/components/PortalProducts";
import PortalFeedback from "@/components/PortalFeedback";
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
  const requestedTab = (await searchParams).tab;
  const tab: PreviewTab = requestedTab === "visits" || requestedTab === "team" || requestedTab === "safety" || requestedTab === "billing" || requestedTab === "account" || requestedTab === "products" || requestedTab === "feedback" ? requestedTab : "overview";
  const content = tab === "overview" ? <PortalOverview data={data} preview />
    : tab === "visits" ? <PortalVisits data={data} preview />
    : tab === "team" ? <PortalTeam data={data} />
    : tab === "safety" ? <PortalSafety />
    : tab === "billing" ? <PortalBilling data={data} />
    : tab === "account" ? <PortalAccount data={data} />
    : tab === "products" ? <PortalProducts data={data} />
    : <PortalFeedback data={data} preview />;

  return <>
    <div className="demo-bar">Private preview of the client portal · <Link href={`/admin/clients/${id}`}>Back to client admin</Link></div>
    <header className="top"><div className="wrap">
      <Logo />
      <div className="who"><span>{data.client.contactName} · {data.client.name}</span></div>
    </div></header>
    <Tabs preview={{ href: `/admin/clients/${id}/preview`, tab }} />
    <main className="wrap">{content}</main>
    <footer className="foot wrap">
      {brand.name}{brand.phone && <> · {brand.phone}</>}{brand.email && <> · {brand.email}</>}
      {" · "}Questions about a visit? Contact us anytime.
    </footer>
  </>;
}
