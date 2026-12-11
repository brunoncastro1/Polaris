import {getPortalData} from "@/lib/data";
import {demoMode} from "@/lib/config";
import Link from "next/link";
import type {Product} from "@/lib/product-catalog";
const examples:Product[]=[
  {name:"Neutral floor cleaner",use:"Routine cleaning of compatible hard floors",scope:"Office and shared areas"},
  {name:"Glass cleaner",use:"Glass doors and mirrors",scope:"Entrance and restrooms"},
  {name:"Surface disinfectant",use:"Approved high-touch surfaces",scope:"Restrooms and common areas"},
];
export default async function Products(){
  const data=(await getPortalData())!;
  const products=demoMode?examples:data.products??[];
  const latestBySite=new Map<string,{date:string;materials:string[]}>();
  for(const v of data.visits){if(v.status!=="completed"||!v.reportDetails?.materials?.length)continue;
    const site=v.site||v.title; if(!latestBySite.has(site))latestBySite.set(site,{date:v.reportDetails.date,materials:v.reportDetails.materials});
  }
  return <>
    <div className="greet"><p className="k">YOUR FACILITY / PRODUCT TRANSPARENCY</p><h1>Cleaning products</h1><p className="sub">Products and their intended applications for {data.client.name}.</p></div>
    <section className="panel"><div className="sec-h"><h2>Facility product list</h2><span className="pill info">{demoMode?"Illustrative sample":products.length?"Polaris-confirmed list":"Awaiting confirmation"}</span></div>
    <p className="sub">This is the facility's standard product list, not a record of quantities used at each visit.</p>
    {products.length?<div className="tbl"><table><thead><tr><th>Product</th><th>Purpose</th><th>Service area</th></tr></thead><tbody>{products.map((p,i)=><tr key={i}><td><b>{p.name}</b></td><td>{p.use}</td><td>{p.scope}</td></tr>)}</tbody></table></div>:<p className="hint">Your Polaris team will add product names after confirming your facility's supplies.</p>}
    </section>
    {!demoMode&&latestBySite.size>0&&<section className="panel"><h2>Products recorded in recent reports</h2>{[...latestBySite].map(([site,r])=><div key={site}><h3 style={{fontSize:16,marginTop:16}}>{site}</h3><p className="hint">Reported on {r.date}</p><ul>{r.materials.map((m,i)=><li key={i}>{m}</li>)}</ul></div>)}</section>}
    <section className="panel"><h2>Questions or special requirements?</h2><p>Ask about a product, share a surface requirement, or request a safety data sheet.</p><Link className="btn" href="/portal/feedback">Contact your Polaris team</Link></section>
  </>;
}
