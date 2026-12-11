import "server-only";
import {supabaseAdmin} from "./supabase/admin";
import {validReportId} from "./report-drafts";
import type {Product} from "./product-catalog";
export async function readClientProducts(clientId:string):Promise<Product[]> {
  if(!validReportId(clientId))return [];
  const {data,error}=await supabaseAdmin().storage.from("visit-photos").download(`client-products/${clientId}.json`);
  if(error||!data)return [];
  try {
    const value=JSON.parse(await data.text());
    return value.clientId===clientId&&Array.isArray(value.products)?value.products.filter((p:Product)=>typeof p?.name==="string"&&typeof p.use==="string"&&typeof p.scope==="string"):[];
  }catch{return [];}
}
