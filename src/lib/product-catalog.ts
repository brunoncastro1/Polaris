export type Product = {name:string;use:string;scope:string};
export function parseProductCatalog(text:string):Product[] {
  const lines=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  if(lines.length>40)throw new Error("Use at most 40 products.");
  return lines.map(line=>{
    const fields=line.split("|").map(s=>s.trim());
    if(fields.length!==3||fields.some(s=>!s||s.length>240))throw new Error("Each line needs product name | purpose | service area (up to 240 characters per field).");
    return {name:fields[0],use:fields[1],scope:fields[2]};
  });
}
export function formatProductCatalog(products:Product[]):string {
  return products.map(p=>[p.name,p.use,p.scope].join(" | ")).join("\n");
}
export function npsScore(scores:number[]):number|null {
  if(!scores.length)return null;
  return Math.round(100*(scores.filter(s=>s>=9).length-scores.filter(s=>s<=6).length)/scores.length);
}
export const validNps=(value:string)=>/^(?:[0-9]|10)$/.test(value);
