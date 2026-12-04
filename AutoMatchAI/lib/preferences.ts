export type Preferences = {seats:number,budget:number,roadCap:number,fuel:string,gear:string,km:number,years:number,depreciationCap:number,roadPercent:number,lossPercent:number,monthlyEnergy:number};
export const defaults:Preferences={seats:4,budget:12,roadCap:14,fuel:'Any',gear:'Any',km:35,years:5,depreciationCap:0,roadPercent:12,lossPercent:12,monthlyEnergy:4500};
export type Match = {car:{model:string,id:number,year:number,fuel:string,transmission:string,seats:number,price:number},onRoad:number,loss:number,energy:number,ownership:number};
export function validPreferences(input:unknown): input is Preferences {
 if (!input || typeof input!=='object') return false;
 const p=input as Preferences;
 const ranges:[number,number,number][]=[[p.seats,1,12],[p.budget,.1,1000],[p.roadCap,.1,1500],[p.km,0,1000],[p.years,1,20],[p.depreciationCap,0,1000],[p.roadPercent,0,100],[p.lossPercent,0,80],[p.monthlyEnergy,1,100000]];
 return ranges.every(([x,min,max])=>Number.isFinite(x)&&x>=min&&x<=max)&&Number.isInteger(p.seats)&&Number.isInteger(p.years)&&['Any','Petrol','Diesel','CNG','EV'].includes(p.fuel)&&['Any','Manual','Automatic'].includes(p.gear);
}
