import { NextResponse, type NextRequest } from "next/server";
import { isAdmin } from "@/lib/admin";
import { visitEmailHtml } from "@/lib/email";
import { demoData } from "@/lib/demo-data";

// Renders the real visit email with sample data. Admin only.
export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.redirect(new URL("/admin", req.url));
  const v = demoData.visits.find((x) => x.status === "completed")!;
  const next = demoData.visits.find((x) => x.status === "scheduled");
  const html = visitEmailHtml({
    clientName: demoData.client.name, firstName: demoData.client.contactName.split(" ")[0],
    startsAt: v.startsAt, nextVisit: next?.startsAt ?? null, reportUrl: "https://portal.polarisproclean.com/portal",
  }).replace("https://portal.polarisproclean.com/logo.png", "/logo.png");
  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
