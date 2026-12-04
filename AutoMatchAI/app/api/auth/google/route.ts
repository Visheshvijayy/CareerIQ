import {cookies} from 'next/headers';
import {googleClientId,verifyGoogle} from '../../../../lib/google';
const opts={httpOnly:true,secure:false,sameSite:'lax' as const,path:'/'};
export async function GET(){
 if(!googleClientId())return Response.json({error:'Direct Google sign-in is not configured.'},{status:503});
 const nonce=crypto.randomUUID(),jar=await cookies();jar.set('am-local-nonce',nonce,{...opts,maxAge:300});
 return Response.json({nonce},{headers:{'Cache-Control':'no-store'}});
}
export async function POST(req:Request){
 if(req.headers.get('origin')!=='http://localhost:3000' && req.headers.get('origin')!=='http://127.0.0.1:3000')return new Response(null,{status:403});
 const jar=await cookies(),nonce=jar.get('am-local-nonce')?.value;
 if(!nonce)return new Response(null,{status:401});
 const body=await req.json().catch(()=>null) as {credential?:unknown}|null,token=body?.credential;
 if(typeof token!=='string')return new Response(null,{status:400});
 const identity=await verifyGoogle(token,nonce);
 if(!identity)return new Response(null,{status:401});
 jar.set('am-local-nonce','',{...opts,maxAge:0});
 jar.set('am-local-google',token,{...opts,maxAge:Math.floor(identity.exp-Date.now()/1000)});
 return Response.json({ok:true},{headers:{'Cache-Control':'no-store'}});
}
