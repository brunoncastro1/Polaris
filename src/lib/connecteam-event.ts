import {createHash,timingSafeEqual} from 'node:crypto';
export function validWebhookSecret(received:string|null,expected:string|undefined){
 if(!expected||expected.length<32||!received)return false;
 const a=Buffer.from(received),b=Buffer.from(expected);return a.length===b.length&&timingSafeEqual(a,b);
}
export type ConnecteamEvent={key:string;requestId:string;company:string;eventType:string;timeClockId:string;userId:string;activityId:string;jobId:string;date:string;note:string;files:{name:string;url:string}[];receivedAt:string};
export function parseConnecteamEvent(value:unknown):ConnecteamEvent|null{
 if(!value||typeof value!=='object')return null;const v=value as Record<string,any>,a=v.timeActivity;
 if(v.activityType!=='shift'||!['clock_out','auto_clock_out'].includes(v.eventType))return null;
 const id=(x:unknown)=>typeof x==='string'||typeof x==='number'?String(x).slice(0,200):'';
 if(!id(v.requestId)||!id(v.company)||!id(v.timeClockId)||!id(v.userId)||!a||!id(a.id)||!Number.isFinite(a.end?.timestamp))throw Error('Missing event identifiers or completed activity.');
 const date=new Date(a.end.timestamp*1000);if(!Number.isFinite(+date))throw Error('Invalid service date.');
 const files:{name:string;url:string}[]=[];
 for(const attachment of Array.isArray(a.shiftAttachments)?a.shiftAttachments:[]){
  for(const file of Array.isArray(attachment?.attachment?.files)?attachment.attachment.files:[]){
   if(files.length>=20)break;
   try{const u=new URL(file.fileUrl);if(u.protocol==='https:'&&!u.username&&!u.password&&u.href.length<=4096)files.push({name:String(file.fileName??'Service photo').slice(0,200),url:u.href});}catch{}
  }
 }
 const identity=[id(v.company),id(v.timeClockId),id(v.requestId),v.eventType,id(a.id)].join(':');
 return {key:createHash('sha256').update(identity).digest('hex'),requestId:id(v.requestId),company:id(v.company),eventType:v.eventType,timeClockId:id(v.timeClockId),userId:id(v.userId),activityId:id(a.id),jobId:id(a.jobId),date:new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(date),note:String(a.employeeNote??'').slice(0,3000),files,receivedAt:new Date().toISOString()};
}
