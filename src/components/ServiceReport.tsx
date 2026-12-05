"use client";
import { useState } from "react";
import { fmtDate } from "@/lib/format";

export type ReportPhoto = { url: string; caption: string };
export type ReportContent = { title: string; date: string; site: string; address: string; summary: string; tasks: string[]; materials: string[]; methods: string[]; photos: ReportPhoto[];team?:string };
export default function ServiceReport({ report:r, draft=false }: { report:ReportContent; draft?:boolean }) {
  const [selected,setSelected]=useState<number|null>(null);
  return <article className="service-report">
    {draft && <div className="report-draft">PRIVATE DRAFT <span>For Polaris review - not released to the client</span></div>}
    <header className="report-hero">
      <div className="report-brand"><img src="/logo.png" alt="Polaris Pro Clean"/><span>POLARIS PULSE · BETA</span></div>
      <div className="report-hero-body"><p className="report-eyebrow">{fmtDate(r.date,{month:"long",day:"numeric",year:"numeric"})}</p><h1>{r.title}</h1><p className="report-client">{r.site}</p><p className="report-address">{r.address}</p><div className="report-pills"><span>Detailed facility care</span><span>{r.photos.length} service photos</span></div></div>
      <div className="report-gold-line"/>
    </header>
    <section className="report-intro"><span className="report-number">01</span><div><p className="report-eyebrow">THE VISIT</p><h2>A detailed refresh of your workspace</h2><p>{r.summary}</p></div></section>
    <section className="report-section"><div className="report-section-heading"><div><p className="report-eyebrow">02 / SCOPE OF SERVICE</p><h2>Care, down to the details.</h2></div><span className="report-count">{r.tasks.length} documented items</span></div><div className="report-scope-grid">{r.tasks.map((task,i)=>{const colon=task.indexOf(":");return <div className="report-scope-card" key={i}><span className="report-check">✓</span><div><h3>{colon>0 ? task.slice(0,colon) : `Service detail ${i+1}`}</h3><p>{colon>0 ? task.slice(colon+1).trim() : task}</p></div></div>})}</div></section>
    {r.materials.length>0 && <section className="report-section report-materials"><div className="report-section-heading"><div><p className="report-eyebrow">03 / MATERIALS & METHODS</p><h2>Purposeful products. Careful application.</h2></div></div><div className="report-products">{r.materials.map((text,i)=>{const c=text.indexOf(":");return <div key={i}><span className="report-product-index">{String(i+1).padStart(2,"0")}</span><div><h3>{c>0?text.slice(0,c):text}</h3>{c>0&&<p>{text.slice(c+1).trim()}</p>}</div></div>})}</div>{r.methods.length>0&&<div className="report-methods"><h3>Our approach</h3><ul>{r.methods.map((m,i)=><li key={i}>{m}</li>)}</ul></div>}</section>}
    <section className="report-section"><div className="report-section-heading"><div><p className="report-eyebrow">04 / PHOTO RECORD</p><h2>A closer look at the serviced spaces.</h2><p className="report-muted">Selected photos documenting this visit. Select a photo to view it in full.</p></div></div><div className="report-photo-grid">{r.photos.map((photo,i)=><figure key={photo.url}><button type="button" onClick={()=>setSelected(i)} aria-label={`View ${photo.caption}`}><img src={photo.url} alt={photo.caption} loading="lazy"/></button><figcaption><span>{String(i+1).padStart(2,"0")}</span>{photo.caption}</figcaption></figure>)}</div></section>
    <footer className="report-footer"><b>POLARIS PRO CLEAN</b><span>Thoughtful care for the spaces where you work.</span></footer>
    {selected!==null&&<div className="report-lightbox" role="dialog" aria-modal="true" aria-label="Service photo viewer"><button type="button" className="report-lightbox-close" onClick={()=>setSelected(null)}>Close photo ×</button><img src={r.photos[selected].url} alt={r.photos[selected].caption}/><p>{r.photos[selected].caption}</p><div><button type="button" onClick={()=>setSelected((selected+r.photos.length-1)%r.photos.length)}>← Previous</button><button type="button" onClick={()=>setSelected((selected+1)%r.photos.length)}>Next →</button></div></div>}
  </article>;
}
