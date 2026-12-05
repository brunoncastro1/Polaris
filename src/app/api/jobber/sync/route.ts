import { NextRequest, NextResponse } from "next/server";
import { syncVisit } from "@/lib/jobber";

// Manual re-sync of one visit: POST /api/jobber/sync  { "visitId": "<Jobber visit id>", "sendEmail": true }
// Header: Authorization: Bearer ADMIN_SECRET
export async function POST(req: NextRequest) {
  if (!process.env.ADMIN_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.ADMIN_SECRET}`)
    return new NextResponse("Not allowed", { status: 403 });
  const { visitId } = await req.json();
  const r = await syncVisit(visitId);
  const email = {sent:false,reason:'Owner approval required from the report review page.'};
  return NextResponse.json({ ...r, email });
}
