import Link from "next/link";

const controls = [
  { title: "Product safety", body: "Use products according to label directions, keep product information available, use the right PPE, and keep chemicals away from children, food, and public areas." },
  { title: "Team culture & training", body: "Our training plan covers site orientation, chemical handling, PPE, spill response, respectful conduct, and when to escalate a concern to Polaris." },
  { title: "Quality control", body: "Each visit can be checked against the service checklist, supported by photos and a completion note, with supervisor review and a private feedback path." },
  { title: "Child- and community-aware", body: "For schools, churches, and nonprofits, the service plan can account for classrooms, nurseries, kitchens, high-touch areas, quiet hours, and facility-specific rules." },
];

const references = [
  { name: "OSHA Cleaning Industry", href: "https://www.osha.gov/cleaning-industry", detail: "Worker safety hazards and controls for janitorial services." },
  { name: "EPA Safer Choice", href: "https://www.epa.gov/saferchoice", detail: "A reference for evaluating safer cleaning ingredients and products." },
  { name: "CDC Early Care & Education", href: "https://www.cdc.gov/hygiene/about/how-to-clean-and-disinfect-early-care-and-education-settings.html", detail: "Cleaning, sanitizing, and disinfecting guidance for child-serving settings." },
  { name: "ISSA", href: "https://www.issa.com/", detail: "Professional cleaning and facility-services resources." },
];

export default function PortalSafety() {
  return (
    <>
      <div className="sec-h">
        <div><h2>Safety &amp; quality</h2><p className="sub">The systems behind a clean, respectful, and dependable service.</p></div>
        <span className="pill info">Polaris framework</span>
      </div>
      <section className="panel safety-hero">
        <div className="k">POLARIS PRO CLEAN · SAFETY &amp; QUALITY</div>
        <h3>Cleaning should protect the people who use the space.</h3>
        <p className="sub">Our approach is informed by ISSA cleaning resources, OSHA cleaning-industry guidance, EPA safer-product principles, and CDC guidance for child-serving settings. It brings those references together with product handling, team training, visit checklists, supervisor review, and a clear path for concerns.</p>
        <div className="safety-actions"><Link className="btn" href="/portal/products">View products used</Link><Link className="btn ghosty" href="/portal/team">Meet the team</Link></div>
      </section>
      <div className="safety-grid">
        {controls.map((control) => <article className="panel safety-card" key={control.title}><span className="safety-check" aria-hidden="true">✓</span><div><h3>{control.title}</h3><p className="sub">{control.body}</p></div></article>)}
      </div>
      <section className="panel">
        <div className="sec-h"><div><h2>Reference frameworks</h2><p className="sub">Useful public guidance we use to shape our conversations and site plans.</p></div></div>
        <div className="safety-reference-grid">{references.map((reference) => <a className="safety-reference" href={reference.href} target="_blank" rel="noreferrer" key={reference.name}><strong>{reference.name}</strong><span>{reference.detail}</span></a>)}</div>
        <p className="hint safety-disclaimer">These links are reference frameworks, not certification badges or agency endorsements of Polaris Pro Clean.</p>
      </section>
      <section className="panel safety-note"><strong>Need a site-specific safety plan?</strong><p className="sub">Tell Polaris about classrooms, nursery rooms, kitchens, allergies, access rules, or special events so the visit plan can reflect your facility.</p></section>
    </>
  );
}
