'use client';
import {useEffect,useRef,useState} from 'react';
import {BookOpen, ChevronDown, Compass, Layers3, X} from 'lucide-react';
import {Header} from './shared';
import {SceneStage} from './scene-stage';
import {icons,type IconCar} from '../lib/heritage';
import model from '../lib/model.json';

function Story({car,close}:{car:IconCar,close:()=>void}){
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const d=ref.current;d?.showModal();return()=>d?.close()},[]);
  return <dialog ref={ref} className="story" aria-labelledby="story-title" onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div><div className="storyMedia">{car.id==='porsche'?
      <video controls playsInline preload="none" poster="/images/porsche.webp" src="/film/drive.mp4" aria-label="Classic Porsche 911 driving film"/>:
      <img src={'/images/'+car.image+'.webp'} alt={car.name}/>}</div>
      <button className="roundButton close" onClick={close} aria-label="Close story"><X size={19}/></button>
      <div className="storybody"><div className="eyebrow">{car.country} · {car.year}</div><h2 id="story-title">{car.name}</h2><p>{car.story}</p>
        <div className="specs">{[[car.engine,'Engine'],[car.power,car.power.endsWith('PS')?'Output':'Displacement'],[car.detail,car.detailLabel]].map(([v,l])=><div key={l}><small>{l}</small><strong>{v}</strong></div>)}</div>
        <a className="source" target="_blank" rel="noreferrer" href={car.url}>{car.source}</a><small className="imgcredit">Illustrated vehicle scene</small>
      </div>
    </div>
  </dialog>;
}

export default function Home(){
  const [filter,setFilter]=useState('All eras'),[story,setStory]=useState<IconCar|null>(null);
  const filtered=icons.filter(car=>filter==='All eras'||car.year.startsWith(filter.slice(0,3)));
  return <div className="experience">
    <Header active="Home"/>
    <SceneStage suspended={!!story}/>
    <main className="chapters">
      <section id="discovery" className="chapter opening" aria-labelledby="drive-title">
        <div className="heroCopy">
          <div className="eyebrow"><i/>Automotive intelligence</div>
          <h1 id="drive-title">Find Your<br/><em>Perfect Drive.</em></h1>
          <p>Intelligent recommendations. Exceptional journeys.</p>
          <a className="btn primary discover" href="/finder"><Compass size={19}/>Discover Your Match</a>
        </div>
      </section>
      <section id="intelligence" className="chapter" aria-labelledby="intelligence-title">
        <div className="chapterCopy"><div className="eyebrow"><i/>Match intelligence</div>
          <h2 id="intelligence-title">A drive that<br/><em>fits your life.</em></h2>
          <p>Your budget, family size and daily distance shape your shortlist. Compare on-road prices, energy costs and depreciation together.</p>
          <div className="modelFigures"><div><strong>{model.rows.toLocaleString('en-IN')}</strong><small>Dataset records</small></div><div><strong>{model.models}</strong><small>Car models</small></div></div>
          <a className="btn outline" href="/method"><Layers3 size={17}/>How matching works</a>
        </div>
      </section>
      <section id="collection" className="chapter" aria-labelledby="collection-title">
        <div className="chapterCopy collectionCopy"><div className="eyebrow"><i/>Design & engineering</div><h2 id="collection-title">Classic <em>icons.</em></h2>
          <div className="collectionTools"><p>Explore the machines that shaped the modern sports car.</p>
            <label className="selectWrap"><select aria-label="Filter cars by era" value={filter} onChange={e=>setFilter(e.target.value)}>{['All eras','1950s','1960s'].map(v=><option key={v}>{v}</option>)}</select><ChevronDown size={14}/></label></div>
          <div className="classicList">{filtered.map(v=><button key={v.id} onClick={()=>setStory(v)} aria-label={'Read about the '+v.name}>
            <img src={'/images/'+v.image+'.webp'} loading="lazy" alt=""/><span><strong>{v.name}</strong><small>{v.year} · {v.engine}</small></span><BookOpen size={16}/>
          </button>)}</div>
        </div>
      </section>
    </main>
    {story&&<Story car={story} close={()=>setStory(null)}/>}
  </div>;
}
