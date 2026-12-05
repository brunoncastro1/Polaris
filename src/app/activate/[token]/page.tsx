import Link from "next/link";
import {readClientActivation} from "@/lib/portal-activation";
import ActivationForm from "./ActivationForm";
export const dynamic="force-dynamic";
export const metadata={title:"Activate your access | Polaris Pulse",referrer:"no-referrer" as const,robots:{index:false,follow:false}};
export default async function Activate({params}:{params:Promise<{token:string}>}){
  const {token}=await params;const invitation=await readClientActivation(token);
  return <main className="auth"><div className="auth-card"><div style={{background:"#1b2d46",padding:24,borderRadius:12}}><img src="/logo.png" alt="Polaris Pro Clean" style={{width:230,maxWidth:"100%",height:"auto"}}/></div><p className="k">POLARIS PULSE · BETA</p>{invitation?<><h1>Create your password</h1><p className="hint">Secure access for {invitation.email}. This personal link expires seven days after it was issued and can be used once.</p><ActivationForm token={token}/></>:<><h1>Request a new activation link</h1><p>This link has expired, has already been used, or is no longer valid.</p><p className="hint">Reply to Bruno's email, write to sales@polarisproclean.com, or call (312) 731-3883 for a new invitation.</p><Link href="/login">Already activated? Sign in</Link></>}</div></main>;
}
