import {notFound} from "next/navigation";
import {readInvitation} from "@/lib/nps-invitations";
import NpsForm from "./NpsForm";
export const dynamic="force-dynamic";
export const metadata={title:"Polaris Pro Clean | Client survey",robots:{index:false,follow:false},referrer:"no-referrer"};
export default async function Survey({params}:{params:Promise<{token:string}>}){
  const {token}=await params;
  if(token!=="demo"&&!await readInvitation(token))notFound();
  return <main className="public-feedback-page"><header><img src="/logo.png" alt="Polaris Pro Clean"/><span>CLIENT CARE</span></header><div className="public-feedback-body">{token==="demo"&&<p className="pill info">Demo only · nothing is saved or sent</p>}<p className="k">YOUR OPINION MATTERS</p><h1>Help us improve</h1><p className="sub">A quick private survey from your Polaris Pro Clean team. No portal login required.</p><NpsForm token={token}/><p className="hint">Questions? Call or text 847-383-7869.</p></div></main>;
}
