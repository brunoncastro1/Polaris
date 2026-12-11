import type {Invoice} from "./types";

// Illustrative commercial billing, never written to the database or payable.
export const sampleBilling:Invoice[]=[
 {id:"sample-nov",number:"DEMO-1048",subject:"Monthly custodial services · November · multi-site facility",issuedAt:"2026-11-30",dueAt:"2026-12-15",total:8457.25,balance:8457.25,status:"awaiting_payment",paymentUrl:null},
 {id:"sample-floor",number:"DEMO-1044",subject:"Periodic floor care & detail cleaning",issuedAt:"2026-11-15",dueAt:"2026-11-30",total:3912.80,balance:0,status:"paid",paymentUrl:null},
 {id:"sample-oct",number:"DEMO-1031",subject:"Monthly custodial services · October · multi-site facility",issuedAt:"2026-10-31",dueAt:"2026-11-15",total:8457.25,balance:0,status:"paid",paymentUrl:null}
];
