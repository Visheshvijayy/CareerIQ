import {cookies} from 'next/headers';
export async function POST(req:Request){
 if(req.headers.get('origin')!=='http://localhost:3000' && req.headers.get('origin')!=='http://127.0.0.1:3000')return new Response(null,{status:403});
 (await cookies()).set('am-local-google','',{secure:false,httpOnly:true,sameSite:'lax',path:'/',maxAge:0});
 return Response.redirect(new URL('/',req.headers.get('origin')!),303);
}
