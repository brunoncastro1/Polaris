import PortalOverview from "@/components/PortalOverview";
import { getPortalData } from "@/lib/data";

export default async function Overview() {
  return <PortalOverview data={(await getPortalData())!} />;
}
