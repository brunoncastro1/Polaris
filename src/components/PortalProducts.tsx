import Image from "next/image";
import { getPortalData } from "@/lib/data";
import { defaultCleaningProducts } from "@/lib/portal-defaults";
import type { PortalData } from "@/lib/types";

export default async function PortalProducts({ data: providedData }: { data?: PortalData } = {}) {
  const { client } = providedData ?? (await getPortalData())!;
  const products = client.cleaningProducts?.length ? client.cleaningProducts : defaultCleaningProducts;
  return (
    <>
      <div className="sec-h">
        <div><h2>Products used</h2><p className="sub">Professional products selected for your facility and the surfaces we care for.</p></div>
      </div>
      <div className="product-grid">
        {products.map((product) => (
          <article className="panel product-card" key={product.image}>
            <Image src={`/cleaning-products/${product.image}.webp`} alt={product.name} width={110} height={150} unoptimized />
            <div><h3>{product.name}</h3><p className="sub">{product.use}</p></div>
          </article>
        ))}
      </div>
    </>
  );
}
