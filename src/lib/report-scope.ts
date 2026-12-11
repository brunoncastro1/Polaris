export type ScopeGroup={title:string;description:string;photoPattern:RegExp;items:{title:string;detail:string}[]};
/** Organize recorded work without adding services or marking unrecorded work as complete. */
export function groupReportScope(tasks:string[]):ScopeGroup[]{
 const groups:ScopeGroup[]=[
  {title:'Entrance, reception & glass',description:'The first impression and frequently touched entry surfaces.',photoPattern:/reception|entrance|vestibule|lobby/i,items:[]},
  {title:'Offices & workstations',description:'Workstations, shared furniture and accessible equipment surfaces.',photoPattern:/office|workstation/i,items:[]},
  {title:'Kitchen & break area',description:'Shared food-service surfaces and accessible fixtures.',photoPattern:/kitchen|break area/i,items:[]},
  {title:'Restroom care',description:'Fixtures, touchpoints, supplies and accessible surrounding surfaces.',photoPattern:/restroom|bathroom/i,items:[]},
  {title:'Floor care, waste & closing',description:'Floor cleaning, waste handling and the recorded closing tasks.',photoPattern:/floor|waste|closing/i,items:[]},
  {title:'Conference rooms',description:'Recorded work in conference and meeting rooms.',photoPattern:/conference|meeting room/i,items:[]},
  {title:'Warehouse floor',description:'Recorded warehouse work from the applicable service visit.',photoPattern:/warehouse|almac[eé]n|bodega/i,items:[]},
  {title:'Additional recorded work',description:'Other service details documented for this visit.',photoPattern:/$^/,items:[]}
 ];
 for(const [i,task] of tasks.entries()){
  const colon=task.indexOf(':'),title=colon>0?task.slice(0,colon).trim():`Recorded service ${i+1}`,detail=colon>0?task.slice(colon+1).trim():task;
  const topic=colon>0?title:task;
  const index=/warehouse|almac[eé]n|bodega/i.test(topic)?6:/conference|meeting room/i.test(topic)?5:/restroom|bathroom|toilet|urinal/i.test(topic)?3:/kitchen|break.area/i.test(topic)?2:/floor|waste|bin|liner|closing/i.test(topic)?4:/entrance|reception|window|glass|sill/i.test(topic)?0:/office|workstation|desk|meeting|equipment|shelving/i.test(topic)?1:7;
  groups[index].items.push({title,detail});
 }
 return groups.filter(g=>g.items.length);
}
