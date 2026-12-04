import {recommend} from "../../../lib/match";
import {validPreferences} from "../../../lib/preferences";
export async function POST(request:Request){
 const p=await request.json().catch(()=>null);
 if(!validPreferences(p))return Response.json({error:"Check your requirements and try again."},{status:400});
 return Response.json({matches:recommend(p)},{headers:{"Cache-Control":"no-store"}});
}
