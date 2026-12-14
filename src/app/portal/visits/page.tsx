import PortalVisits from "@/components/PortalVisits";
import { getPortalData } from "@/lib/data";

export default async function Visits({ searchParams }: { searchParams: Promise<{ site?: string }> }) {
  const { site } = await searchParams;
  return <PortalVisits data={(await getPortalData())!} site={site} />;
}
