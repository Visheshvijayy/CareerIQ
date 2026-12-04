'use client';
import {useEffect,useRef,useState} from 'react';
import {ChevronsDown, Pause, Play} from 'lucide-react';

const scenes = [
  {asset:'porsche', name:'Porsche 911 GT3 RS', section:'discovery', chapter:'Discover'},
  {asset:'amg', name:'Mercedes-AMG GT', section:'intelligence', chapter:'Intelligence'},
  {asset:'r8', name:'Audi R8', section:'collection', chapter:'Collection'}
];

export function SceneStage({suspended}:{suspended:boolean}){
  const stage = useRef<HTMLDivElement>(null);
  const [current,setCurrent] = useState(0);
  const [paused,setPaused] = useState(true);
  const [tabHidden,setTabHidden] = useState(false);
  useEffect(()=>{
    const pref=window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>setPaused(pref.matches);
    const visibility=()=>setTabHidden(document.hidden);
    sync(); visibility(); pref.addEventListener('change',sync); document.addEventListener('visibilitychange',visibility);
    return ()=>{pref.removeEventListener('change',sync);document.removeEventListener('visibilitychange',visibility)};
  },[]);
  useEffect(()=>{
    const backing=stage.current;
    if (!backing) return;
    const panels=scenes.map(scene=>document.getElementById(scene.section));
    const layers=Array.from(backing.querySelectorAll<HTMLElement>('.sceneLayer'));
    let frame=0;
    function update(){
      frame=0;
      const h=window.innerHeight;
      let active=0;
      panels.forEach((panel,i)=>{
        if(!panel)return;
        const top=panel.getBoundingClientRect().top;
        const blend=i===0?1:Math.max(0,Math.min(1,(h*.84-top)/(h*.62)));
        layers[i].style.opacity=String(paused?Number(blend>=.5):blend*blend*(3-2*blend));
        if(blend>=.5)active=i;
        const offset=paused?0:Math.max(-1,Math.min(1,-top/h))*1.5;
        layers[i].style.setProperty('--pan',offset+'%');
      });
      setCurrent(active);
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
    update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
    const observer=new ResizeObserver(schedule);panels.forEach(p=>p&&observer.observe(p));
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);observer.disconnect()};
  },[paused]);
  return <>
    <div ref={stage} className={'sceneStage'+(paused||suspended||tabHidden?' still':'')} aria-hidden="true">
      {scenes.map((s,i)=><div className="sceneLayer" key={s.asset} style={{opacity:i===0?1:0}}>
        <picture><source media="(max-width: 700px) and (orientation:portrait)" srcSet={'/cinema/'+s.asset+'-mobile.webp'}/>
          <img src={'/cinema/'+s.asset+'.webp'} alt="" fetchPriority={i===0?'high':'low'}/>
        </picture>
      </div>)}
      <div className="sceneShade"/>
    </div>
    <div className="sceneDock" aria-label="Driving scenes">
      <div className="modelPlate"><span className="frameIcon" aria-hidden="true"/><div><small>In frame</small><strong>{scenes[current].name}</strong></div></div>
      <div className="dockMiddle">{current<2&&<a href={'#'+scenes[current+1].section}><ChevronsDown size={15}/>Scroll to explore</a>}</div>
      <div className="sceneControls"><span className="sceneCount">0{current+1} <span>/ 03</span></span><div className="sceneStops">{scenes.map((scene,i)=><a key={scene.asset} href={'#'+scene.section} aria-label={'View '+scene.name+' scene'} aria-current={current===i?'step':undefined} title={scene.chapter}><span/></a>)}</div>
        <button className="roundButton" onClick={()=>setPaused(!paused)} aria-label={paused?'Enable cinematic motion':'Pause cinematic motion'} title={paused?'Enable motion':'Pause motion'}>{paused?<Play size={14}/>:<Pause size={14}/>}</button>
      </div>
    </div>
  </>;
}
