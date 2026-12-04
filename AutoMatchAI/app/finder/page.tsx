'use client';
import {useState,useRef} from 'react';
import {Compass,SlidersHorizontal,Check} from 'lucide-react';
import {Header,Footer} from '../shared';
import {defaults,type Match,type Preferences} from '../../lib/preferences';
import model from '../../lib/model.json';
const money=(n:number)=>'₹'+n.toFixed(2)+' lakh';
function Field({title,unit,k,p,set,min,max,step=1}:{title:string,unit:string,k:keyof Preferences,p:Preferences,set:(k:keyof Preferences,v:number)=>void,min:number,max:number,step?:number}){
 return <label className="field">{title}<span className="inputwrap"><input type="number" required min={min} max={max} step={step} value={Number.isNaN(p[k])?'':p[k]} onChange={e=>set(k,e.target.valueAsNumber)}/><small>{unit}</small></span></label>
}
export default function Finder(){
 const [p,setP]=useState<Preferences>(defaults),[result,setResult]=useState<Preferences|null>(null),[advanced,setAdvanced]=useState(false);
 const [list,setList]=useState<Match[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const requestId=useRef(0);
 const out=useRef<HTMLElement>(null);
 const set=(k:keyof Preferences,v:number|string)=>{requestId.current++;setP(old=>({...old,[k]:v}));setResult(null);setBusy(false);setError('')};
 const field=(title:string,unit:string,k:keyof Preferences,min:number,max:number,step=1)=><Field {...{title,unit,k,p,set,min,max,step}}/>;
 async function submit(e:React.FormEvent) {
  e.preventDefault();
  const id=++requestId.current;
  setBusy(true);setResult(null);setError('');
  try{
   const res=await fetch('/api/matches',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)});
   const response=await res.json() as {matches?:Match[],error?:string};
   if(!res.ok||!Array.isArray(response.matches))throw new Error(response.error||'Could not load your shortlist. Please try again.');
   if(id===requestId.current){setList(response.matches);setResult({...p});setTimeout(()=>out.current?.scrollIntoView({behavior:'smooth',block:'start'}),30)}
  }catch(e){if(id===requestId.current)setError(e instanceof Error?e.message:'Please try again.')}
  finally{if(id===requestId.current)setBusy(false)}
 }
 return <><Header active="Car finder"/><main className="paper"><div className="toolWrap"><div className="eyebrow"><i/>The car finder</div><h1>Find your <em>match.</em></h1><p className="lede">Tell us who’s coming along, how far you drive and what you want to spend.</p><div className="finderGrid"><form className="panel" onSubmit={submit}><h2>Your requirements</h2><div className="fields">{field('Family members, including driver','people','seats',1,12)}{field('Daily running','km/day','km',0,1000)}{field('Base price budget','₹ lakh','budget',.1,1000,.1)}{field('Maximum on-road cost','₹ lakh','roadCap',.1,1500,.1)}</div>{([['fuel','Fuel type',['Any','Petrol','Diesel','CNG','EV']],['gear','Transmission',['Any','Manual','Automatic']]] as const).map(([k,label,options])=><fieldset key={k}><legend>{label}</legend><div className="pills">{options.map(v=><button type="button" aria-pressed={p[k]===v} className={p[k]===v?'chosen':''} key={v} onClick={()=>set(k,v)}>{v}</button>)}</div></fieldset>)}<button className="disclose" type="button" aria-expanded={advanced} onClick={()=>setAdvanced(!advanced)}><SlidersHorizontal size={16}/> Ownership & depreciation <span>{advanced?'−':'+'}</span></button>{advanced&&<div className="fields advanced">{field('Ownership period','years','years',1,20)}{field('Monthly fuel or charging target','₹/month','monthlyEnergy',1,100000)}{field('Annual depreciation assumption','%','lossPercent',0,80,.1)}{field('On-road taxes & fees assumption','%','roadPercent',0,100,.1)}{field('Maximum depreciation loss','₹ lakh','depreciationCap',0,1000,.1)}<small>Use 0 for no depreciation limit.</small></div>}<button className="btn primary matchbtn" type="submit" disabled={busy}><Compass size={18}/>{busy?'Finding your matches…':'Find matching cars'}</button>{error&&<p role="alert">{error}</p>}</form>
 <aside className="sidepanel"><div className="eyebrow light"><i/>Your driving profile</div><h2>The daily drive.</h2><p className="largeStat">{Number.isFinite(p.km)?(p.km*365).toLocaleString('en-IN'):'—'} <small>km/year</small></p><div className="sideDetails"><span>Passengers incl. driver <b>{p.seats||'—'}</b></span><span>Fuel preference <b>{p.fuel}</b></span><span>Ownership period <b>{p.years} years</b></span></div><p>Estimates use {p.roadPercent}% for on-road charges and {p.lossPercent}% yearly depreciation. Adjust both in ownership settings.</p><a href="/method">View model & data details</a></aside></div>
 {result&&<section ref={out} className="results" aria-live="polite"><div className="eyebrow"><i/>Your shortlist</div><h2>{list.length?'Your closest matches.':'No exact matches.'}</h2><p>{list.length?'The model ranked these CSV records within your limits. Some fuel and seating combinations in the source are unrealistic.':'Try increasing your budget or choosing Any for fuel or transmission. Your current limits exclude every catalogue entry.'}</p>{list.map((r,i)=><article className="resultcard" key={r.car.model}><div className="resultTop"><div><div className="eyebrow">{i===0?'Closest match':'Alternative '+i}</div><h3>{r.car.model}</h3><p>{r.car.year} · {r.car.fuel} · {r.car.transmission} · CSV record #{r.car.id}</p></div><span className="fits"><Check size={14}/>{r.car.seats} seats</span></div><div className="costgrid">{[['Est. on-road',money(r.onRoad)],['Fuel / charging per year','₹'+Math.round(r.energy).toLocaleString('en-IN')],[result.years+'-year depreciation',money(r.loss)],[result.years+'-year energy + value loss',money(r.ownership)]].map(([l,v])=><div key={l}><small>{l}</small><b>{v}</b></div>)}</div><p className="rationale">Listed at {money(r.car.price)}, this record fits your {money(result.roadCap)} on-road ceiling. At {result.km} km/day, its estimated energy cost is ₹{(r.energy/12).toFixed(0)} per month.</p></article>)}</section>}
 <div className="datanote"><strong>{model.source} · {model.rows.toLocaleString('en-IN')} records · {model.models} models.</strong> The CSV includes unverified vehicle configurations. Its Price field is treated as the base price. Energy estimates use ₹{model.rates.Petrol}/L for petrol, ₹{model.rates.Diesel}/L for diesel and ₹{model.rates.CNG}/kg for CNG. EV estimates assume {model.evKwhPerKm} kWh/km at ₹{model.rates.EV}/kWh. Ownership estimates exclude maintenance, financing and insurance renewals.</div></div></main><Footer/></>
}
