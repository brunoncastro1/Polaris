import {NextRequest,NextResponse} from 'next/server';
import {validWebhookSecret,parseConnecteamEvent} from '@/lib/connecteam-event';
import {alertOwnerOfClockout} from "@/lib/connecteam-owner-alert";
import {supabaseAdmin} from '@/lib/supabase/admin';
export const runtime='nodejs';
export async function POST(req:NextRequest){
 const secret=process.env.CONNECTEAM_WEBHOOK_SECRET;
 if(!secret||secret.length<32)return NextResponse.json({error:'Integration not configured.'},{status:503});
 if(!validWebhookSecret(req.headers.get('x-webhook-secret'),secret))return NextResponse.json({error:'Unauthorized.'},{status:401});
 const max=1024*1024;if(Number(req.headers.get('content-length')??0)>max)return new NextResponse(null,{status:413});
 const reader=req.body?.getReader();if(!reader)return new NextResponse(null,{status:400});
 const chunks:Uint8Array[]=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();return new NextResponse(null,{status:413});}chunks.push(value);}
 let event;try{event=parseConnecteamEvent(JSON.parse(Buffer.concat(chunks).toString('utf8')));}catch{return NextResponse.json({error:'Invalid completed activity.'},{status:400});}
 if(!event)return NextResponse.json({ignored:true});
 // Durable receipt only. No external URL fetch, publication, account creation or client email.
 const bucket=supabaseAdmin().storage.from('visit-photos'),path=`connecteam-events/${event.key}.json`;
 const {error}=await bucket.upload(path,Buffer.from(JSON.stringify(event)),{contentType:'application/json',upsert:false});
 if(error){const {data:exists}=await bucket.exists(path);if(exists){await alertOwnerOfClockout(event);return NextResponse.json({received:true,duplicate:true});}return NextResponse.json({error:'Receipt not saved; retry delivery.'},{status:503});}
 await alertOwnerOfClockout(event);
 return NextResponse.json({received:true,reviewRequired:true});
}
