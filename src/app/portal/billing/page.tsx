import { getPortalData } from "@/lib/data";
import { fmtDate, money } from "@/lib/format";
import {demoMode} from "@/lib/config";
import {sampleBilling} from "@/lib/sample-billing";

const label = (s: string) => ({ paid: "Paid", awaiting_payment: "Awaiting payment", past_due: "Past due", bad_debt: "Past due" } as Record<string, string>)[s] ?? (s ? s.replace(/_/g, " ") : "—");

export default async function Billing() {
  const { invoices:actualInvoices } = (await getPortalData())!;
  const example=demoMode||(process.env.VERCEL_ENV==="preview"&&actualInvoices.length===0);
  const invoices=example?sampleBilling:actualInvoices;
  const billed=invoices.reduce((a,i)=>a+i.total,0);
  const due = invoices.reduce((a, i) => a + i.balance, 0);
  const year = example?2026:new Date().getFullYear();
  const paidYear = invoices.filter((i) => i.issuedAt.startsWith(String(year))).reduce((a, i) => a + (i.total - i.balance), 0);
  const payable = example?undefined:invoices.find((i) => i.balance > 0 && i.paymentUrl);
  return (
    <>
      <header className="products-hero"><p className="k">POLARIS PULSE · ACCOUNT TRANSPARENCY</p><h1>Billing &amp; invoices</h1><p>Review service charges, invoice history and payment status in one place.</p></header>
      {example&&<div className="panel billing-demo" role="note"><div className="sec-h"><h2>Illustrative corporate account</h2><span className="pill warn">DEMO · NOT REAL INVOICES</span></div><p>Sample billing for a fictional multi-site service scenario. These figures demonstrate portal functionality only, not Polaris revenue, active contracts, receivables or amounts owed by your company.</p><p className="hint">No payments can be made against these samples. No invoice records were created.</p></div>}
      <div className="grid3">
        <div className="panel"><div className="k">{example?"Sample billed total":"Total invoiced"}</div><div className="v">{money(billed)}</div><p className="hint">{invoices.length} {example?"sample ":""}invoices</p></div>
        <div className="panel"><div className="k">{example?"Sample paid":"Paid in "+year}</div><div className="v">{money(paidYear)}</div></div>
        <div className="panel"><div className="k">{example?"Sample balance":"Balance due"}</div><div className="v">{money(due)}</div></div>
      </div>
      {example?<div className="panel"><span className="pill info">Payments disabled in demo</span></div>:<div className="panel" style={{ display: "grid", alignContent: "center", gap: 8 }}>
        {payable ? <a className="btn" href={payable.paymentUrl!} target="_blank" rel="noreferrer">Pay {money(due)} securely</a>
          : <span className="pill ok" style={{ justifySelf: "start" }}>{due > 0 ? "Payment link coming soon" : "Nothing to pay"}</span>}
        <span className="hint">Payments are processed by Jobber.</span>
      </div>}
      {invoices.length ? (
        <section className="panel"><div className="sec-h"><h2>{example?"Sample invoice history":"Invoice history"}</h2>{example&&<span className="pill warn">Illustrative only</span>}</div>
        <div className="tbl"><table>
          <thead><tr><th>Invoice</th><th>Date</th><th>Due date</th><th>Service</th><th className="r">Amount</th><th className="r">Balance</th><th>Status</th></tr></thead>
          <tbody>{invoices.map((i) => (
            <tr key={i.id}><td>#{i.number}</td><td>{fmtDate(i.issuedAt)}</td><td>{i.dueAt?fmtDate(i.dueAt):"—"}</td><td>{i.subject}</td><td className="r">{money(i.total)}</td><td className="r">{money(i.balance)}</td>
              <td><span className={`pill ${i.balance > 0 ? "warn" : "ok"}`}>{label(i.status)}{example?" · Sample":""}</span></td></tr>
          ))}</tbody>
        </table></div></section>
      ) : <div className="panel empty">Your invoices will be listed here.</div>}
    </>
  );
}
