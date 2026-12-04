import data from "./catalogue.json";
import model from "./model.json";
import type {Match,Preferences} from "./preferences";
type RecordRow = [label:number,id:number,year:number,fuel:string,gear:string,seats:number,price:number,perKm:number,x:number,y:number,z:number];
const catalogue=data.records as RecordRow[];
export function recommend(p:Preferences):Match[]{
 const energyTarget=p.km>0?p.monthlyEnergy/(p.km*365/12):model.mean[2];
 const priceTarget=Math.min(p.budget,p.roadCap/(1+p.roadPercent/100));
 const [qx,qy,qz]=[priceTarget,p.seats,energyTarget].map((x,i)=>(x-model.mean[i])/model.scale[i]);
 const lossFraction=1-(1-p.lossPercent/100)**p.years;
 const eligible:{row:RecordRow,d:number}[]=[];
 for(const row of catalogue){
  const [,,,fuel,gear,seats,price,,x,y,z]=row;
  const onRoad=price*(1+p.roadPercent/100);
  if(seats<p.seats||price>p.budget||onRoad>p.roadCap+1e-9||(p.depreciationCap>0&&onRoad*lossFraction>p.depreciationCap+1e-9))continue;
  if((p.fuel!=='Any'&&p.fuel!==fuel)||(p.gear!=='Any'&&p.gear!==gear))continue;
  eligible.push({row,d:Math.hypot(x-qx,y-qy,p.km===0?0:z-qz)});
 }
 eligible.sort((a,b)=>a.d-b.d||a.row[1]-b.row[1]);
 const votes=new Map<number,number>();
 const best=new Map<number,typeof eligible[number]>();
 const exact=eligible.length>0&&eligible[0].d<1e-8;
 for(const [i,candidate] of eligible.entries()){
  const label=candidate.row[0];
  if(!best.has(label)) best.set(label,candidate);
  if(i<model.k){
   const w=exact?Number(candidate.d<1e-8):1/candidate.d;
   votes.set(label,(votes.get(label)??0)+w);
  }
 }
 return [...best.values()].sort((a,b)=>(votes.get(b.row[0])??0)-(votes.get(a.row[0])??0)||a.d-b.d||a.row[1]-b.row[1]).slice(0,3).map(({row})=>{
  const [label,id,year,fuel,transmission,seats,price,perKm]=row;
  const onRoad=price*(1+p.roadPercent/100),loss=onRoad*lossFraction,energy=p.km*365*perKm;
  return {car:{model:data.names[label],id,year,fuel,transmission,seats,price},onRoad,loss,energy,ownership:loss+energy*p.years/100000};
 });
}
