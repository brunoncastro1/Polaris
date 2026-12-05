import "server-only";
import {CLIENT_PORTAL_ORIGIN} from "./client-origin";
export async function assertClientDomainReady(){
  try{
    const response=await fetch(`${CLIENT_PORTAL_ORIGIN}/api/portal-status`,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(6000)});
    const data=await response.json();
    if(!response.ok||data.product!=="polaris-pulse"||data.origin!==CLIENT_PORTAL_ORIGIN)throw new Error("Unexpected portal.");
  }catch{throw new Error("Client release is blocked until portal.polarisproclean.com has valid DNS, HTTPS and the Polaris Pulse deployment.");}
}
