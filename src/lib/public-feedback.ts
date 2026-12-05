import "server-only";
import {createHmac,timingSafeEqual} from "node:crypto";
function signature(clientId:string,expires:string){return createHmac("sha256",process.env.ADMIN_SECRET||"demo-feedback-only").update(`public-feedback:${clientId}:${expires}`).digest("hex");}
export function feedbackToken(clientId:string){const expires=String(Date.now()+24*60*60*1000);return {expires,token:signature(clientId,expires)};}
export function validFeedbackToken(clientId:string,expires:string,token:string){const time=Number(expires);if(!/^\d{13}$/.test(expires)||time<Date.now()||time>Date.now()+25*60*60*1000||!/^[a-f0-9]{64}$/.test(token))return false;return timingSafeEqual(Buffer.from(token,"hex"),Buffer.from(signature(clientId,expires),"hex"));}
