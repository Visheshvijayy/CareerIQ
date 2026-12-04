import {cookies} from 'next/headers';
import {googleClientId,verifyGoogle} from '../../lib/google';
import Login from './view';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{from?:string}>}){
 const {from}=await searchParams;
 const closeHref=from==='finder'?'/finder':from==='method'?'/method':'/';
 const token=(await cookies()).get('am-local-google')?.value;
 const google=token?await verifyGoogle(token):null;
 return <Login closeHref={closeHref} name={google?.name??''} direct={!!google} clientId={googleClientId()}/>;
}
