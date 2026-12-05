import {createHash,randomBytes} from "node:crypto";
export const ACTIVATION_TTL_MS=7*24*60*60*1000;
export function activationDigest(token:string){if(!/^[A-Za-z0-9_-]{43}$/.test(token))return null;return createHash("sha256").update(token).digest("hex");}
export function newActivation(now=Date.now()){const token=randomBytes(32).toString("base64url");return {token,hash:activationDigest(token)!,issuedAt:new Date(now).toISOString(),expiresAt:new Date(now+ACTIVATION_TTL_MS).toISOString()};}
export function activationIsCurrent(expiresAt:string,currentHash:string,hash:string,used:boolean,now=Date.now()){const expiry=Date.parse(expiresAt);return Number.isFinite(expiry)&&expiry>now&&currentHash===hash&&!used;}
