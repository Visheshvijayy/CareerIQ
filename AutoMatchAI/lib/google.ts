export function googleClientId(){return process.env.GOOGLE_CLIENT_ID || ''}
const decode=(s:string)=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
type GKey=JsonWebKey & {kid:string};
let cache:{keys:GKey[],expires:number}|undefined;
export async function verifyGoogle(token:string,nonce?:string){
 const client=googleClientId();if(!client||token.length>12000)return null;
 try {
  const [h,p,s,...more]=token.split('.');if(more.length||!s)return null;
  const head=JSON.parse(new TextDecoder().decode(decode(h))),claim=JSON.parse(new TextDecoder().decode(decode(p)));
  if(head.alg!=='RS256'||typeof head.kid!=='string'||!['accounts.google.com','https://accounts.google.com'].includes(claim.iss)||claim.aud!==client||typeof claim.exp!=='number'||claim.exp<=Date.now()/1000||typeof claim.sub!=='string'||!claim.email_verified||typeof claim.email!=='string'||(nonce!==undefined&&claim.nonce!==nonce))return null;
  if(!cache||cache.expires<=Date.now()){
    const res=await fetch('https://www.googleapis.com/oauth2/v3/certs');if(!res.ok)return null;
    const data=await res.json() as {keys:GKey[]};cache={keys:data.keys,expires:Date.now()+300000};
  }
  const jwk=cache.keys.find(k=>k.kid===head.kid);if(!jwk)return null;
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(s),new TextEncoder().encode(h+'.'+p)))return null;
  return {email:claim.email as string,name:String(claim.name||claim.email),exp:claim.exp as number};
 }catch{return null}
}
