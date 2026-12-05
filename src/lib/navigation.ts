export function portalNext(value:unknown){
  const s=typeof value==="string"?value:"";
  return /^\/portal(?:\/|\?|$)/.test(s)&&!/[\\\r\n]/.test(s)?s:"/portal";
}
