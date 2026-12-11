"use client";
import {useActionState} from "react";
import {saveProducts} from "./actions";
import {formatProductCatalog,type Product} from "@/lib/product-catalog";
export default function ProductForm({id,products}:{id:string;products:Product[]}){
  const [state,action,pending]=useActionState(saveProducts,{});
  return <section className="panel"><h2>Client product catalog</h2><p className="sub">Set once during onboarding. Update only when products change. Confirm exact names from labels or supplier records; no generic claims or guessed brands.</p>
    <form action={action} className="team-form"><input type="hidden" name="clientId" value={id}/><label>Product name | Intended application | Service area<textarea name="products" rows={6} maxLength={30000} defaultValue={formatProductCatalog(products)} placeholder="Exact product name | Compatible hard floors | Weekly office"/></label><p className="hint">One product per line. Saving publishes only this facility's product catalog, not a visit or email.</p><button className="btn" disabled={pending}>{pending?"Saving…":"Save confirmed products"}</button>{state.error&&<p className="err" role="alert">{state.error}</p>}{state.message&&<p className="okmsg" role="status">{state.message}</p>}</form>
  </section>;
}
