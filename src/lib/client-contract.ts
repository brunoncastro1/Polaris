import 'server-only';
import {supabaseAdmin} from './supabase/admin';
import {validReportId} from './report-drafts';
export type ClientContract={clientId:string;amount:number|null;frequency:string;optionalAmount:number|null;optionalScope:string;scope:string;notes:string;confirmed:boolean;updatedAt:string};
export async function readClientContract(id:string):Promise<ClientContract|null>{
 if(!validReportId(id))return null;
 const {data,error}=await supabaseAdmin().storage.from('visit-photos').download(`client-contracts/${id}.json`);
 if(error||!data)return null;
 try{const c=JSON.parse(await data.text());return c.clientId===id?c:null;}catch{return null;}
}
