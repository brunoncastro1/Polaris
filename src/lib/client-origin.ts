export const CLIENT_PORTAL_ORIGIN="https://portal.polarisproclean.com";
export function clientUrl(path:string){
  if(!/^\/(?:portal(?:\/|\?|$)|login(?:\?|$)|activate\/[A-Za-z0-9_-]{43}$|feedback\/)/.test(path)||/[\\\r\n]/.test(path))throw new Error("Invalid client portal path.");
  return new URL(path,CLIENT_PORTAL_ORIGIN).href;
}
export function validateClientUrl(value:string,activation=false){
  const url=new URL(value);
  if(url.origin!==CLIENT_PORTAL_ORIGIN||url.username||url.password||url.hash||/[\\\r\n]/.test(value))throw new Error("Customer links must use the verified Polaris portal domain.");
  if(activation?!/^\/activate\/[A-Za-z0-9_-]{43}$/.test(url.pathname):!/^\/(portal(?:\/|$)|login$|feedback\/)/.test(url.pathname))throw new Error("Customer email contains an invalid destination.");
  return url.href;
}
