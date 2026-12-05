import {NextRequest,NextResponse} from "next/server";
import {supabaseServer} from "@/lib/supabase/server";
export async function GET(req:NextRequest){
  const token_hash=req.nextUrl.searchParams.get("token_hash");
  const type=req.nextUrl.searchParams.get("type");
  if(token_hash&&(type==="invite"||type==="recovery")){
    const db=await supabaseServer();
    const {error}=await db.auth.verifyOtp({token_hash,type});
    if(!error)return NextResponse.redirect(new URL("/set-password",req.url));
  }
  return NextResponse.redirect(new URL("/login?notice=activation-link-expired",req.url));
}
