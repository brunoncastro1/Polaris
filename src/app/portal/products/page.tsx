import {getPortalData} from "@/lib/data";
import {demoMode} from "@/lib/config";
import Link from "next/link";
import {professionalProducts} from "@/lib/professional-products";

export default async function Products(){
  const data=(await getPortalData())!;
  const products=data.products??[];
  const preview=demoMode||process.env.VERCEL_ENV==="preview";
  const latestBySite=new Map<string,{date:string;materials:string[]}>();
  for(const v of data.visits){if(v.status!=="completed"||!v.reportDetails?.materials?.length)continue;
    const site=v.site||v.title;if(!latestBySite.has(site))latestBySite.set(site,{date:v.reportDetails.date,materials:v.reportDetails.materials});
  }
  return <>
    <header className="products-hero"><p className="k">POLARIS PULSE · PRODUCT TRANSPARENCY</p><h1>Professional products. Purposeful care.</h1><p>Know what goes into a cleaner, well-maintained workplace. Our product library explains the purpose, benefits and documented credentials of our professional cleaning solutions.</p><div className="products-hero-tags"><span>3 trusted brands</span><span>5 professional solutions</span><span>Surface-specific selection</span></div></header>
    <section aria-labelledby="library-heading">
      <div className="sec-h"><h2 id="library-heading">Professional cleaning product library</h2><span className="pill info">{preview?"Preview · sample catalog":"Standard product library"}</span></div>
      <p className="sub">These products are available in our standard cleaning program. Selection depends on your facility, surface compatibility and agreed service scope; not every product is used at every site or visit.</p>
      <div className="products-grid">{professionalProducts.map(p=><article className="product-card" key={p.id}>
        <div className="product-image"><img src={p.image} alt={p.brand+" "+p.name} width={400} height={400} loading="lazy" referrerPolicy="no-referrer"/></div>
        <div className="product-body"><div className="product-meta"><span className="k">{p.brand}</span><span className="pill info">{p.category}</span></div><h3>{p.name}</h3><p className="product-purpose">{p.purpose}</p>
          {p.certification&&<a className="pill ok product-cert" href={p.certification.url} target="_blank" rel="noopener noreferrer">✓ {p.certification.label} certified</a>}
          <ul className="product-benefits">{p.benefits.filter(b=>!b.includes("GS-37")).map(b=><li key={b}>{b}</li>)}</ul>
          <div className="product-links"><a href={p.source} target="_blank" rel="noopener noreferrer">Product details ↗</a>{p.sds&&<a href={p.sds} target="_blank" rel="noopener noreferrer">SDS {p.sds.includes("sds-search")?"lookup":""} ↗</a>}</div>
        </div>
      </article>)}</div>
    </section>
    <section className="panel product-safety"><h2>Responsible product selection</h2><p>Product compatibility, label instructions, dilution, contact time and Safety Data Sheets guide our cleaning methods. Disinfectants are used only on appropriate surfaces as directed. Product-specific certifications do not imply that all products or Polaris as a company are certified.</p><p className="hint">Ask the Polaris team for the relevant SDS or any facility-specific product requirements.</p></section>
    <section className="panel"><div className="sec-h"><h2>Your facility’s confirmed products</h2><span className="pill info">{products.length?"Polaris-confirmed list":"Awaiting confirmation"}</span></div>
      <p className="sub">Product assignments for {data.client.name}, verified separately from the standard library.</p>
      {products.length?<div className="tbl"><table><thead><tr><th>Product</th><th>Purpose</th><th>Service area</th></tr></thead><tbody>{products.map((p,i)=><tr key={i}><td><b>{p.name}</b></td><td>{p.use}</td><td>{p.scope}</td></tr>)}</tbody></table></div>:<p className="hint">Your Polaris team will confirm the specific products selected for your facility.</p>}
    </section>
    {!demoMode&&latestBySite.size>0&&<section className="panel"><h2>Products recorded in recent reports</h2>{[...latestBySite].map(([site,r])=><div key={site}><h3 style={{fontSize:16,marginTop:16}}>{site}</h3><p className="hint">Reported on {r.date}</p><ul>{r.materials.map((m,i)=><li key={i}>{m}</li>)}</ul></div>)}</section>}
    <section className="panel"><h2>Questions or special requirements?</h2><p>Ask us about a product, sustainability preference, surface requirement or Safety Data Sheet.</p><Link className="btn" href="/portal/feedback">Contact your Polaris team</Link></section>
  </>;
}
