import {NextResponse} from "next/server";
import {CLIENT_PORTAL_ORIGIN} from "@/lib/client-origin";
export function GET(){return NextResponse.json({product:"polaris-pulse",origin:CLIENT_PORTAL_ORIGIN},{headers:{"Cache-Control":"no-store"}});}
