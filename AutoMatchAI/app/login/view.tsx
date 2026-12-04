'use client';
import {useRef,useEffect,useState} from 'react';
import {X} from 'lucide-react';
import {Header,Footer} from '../shared';
type IdentityApi={initialize:(o:{client_id:string,nonce:string,callback:(r:{credential:string})=>void})=>void,renderButton:(el:HTMLElement,options:object)=>void}
export default function Login({name,direct,clientId,closeHref}:{closeHref:string,name:string,direct:boolean,clientId:string}){
 const target=useRef<HTMLDivElement>(null),[error,setError]=useState('');
 useEffect(()=>{
  const onEscape=(event:KeyboardEvent)=>{if(event.key==='Escape')window.location.assign(closeHref)};
  window.addEventListener('keydown',onEscape);
  return ()=>window.removeEventListener('keydown',onEscape);
 },[closeHref]);
 useEffect(()=>{if(!clientId||direct)return;let cancelled=false;
 const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;
 script.onload=async()=>{try{
 const res=await fetch('/api/auth/google',{cache:'no-store'});if(!res.ok)throw Error();const {nonce}=await res.json() as {nonce:string};
 if(cancelled||!target.current)return;const api=(window as unknown as {google:{accounts:{id:IdentityApi}}}).google.accounts.id;
 api.initialize({client_id:clientId,nonce,callback:async({credential})=>{try{const result=await fetch('/api/auth/google',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({credential})});if(result.ok)window.location.assign('/finder');else setError('Google could not verify this session. Reload to try again.')}catch{setError('Unable to connect. Please try again.')}}});
 api.renderButton(target.current,{theme:'outline',size:'large',text:'continue_with',width:270});
 }catch{if(!cancelled)setError('Google sign-in could not load. Check your connection and Google Cloud localhost origin.')}};
 script.onerror=()=>setError('Google sign-in could not load. Check your connection and try again.');document.head.appendChild(script);
 return()=>{cancelled=true;script.remove()}},[clientId,direct]);
 return <><Header user={name}/><main className="loginMain"><div className="loginbox"><a className="loginClose" href={closeHref} aria-label="Close sign-in" title="Close sign-in"><X size={20}/></a><div className="eyebrow"><i/>Driver account</div><h1>{name?'Welcome back.':'Sign in.'}</h1><p>{name?'Signed in as '+name+'. Continue to your personalised car finder.':'Sign in or create an account to start matching cars to your requirements.'}</p>{name&&<a className="btn primary" href="/finder">Continue to car finder</a>}{clientId&&!direct&&<div ref={target} className="gsi"/>}{error&&<p role="alert">{error}</p>}{!name&&<a className="source" href="/finder">Explore car finder as a guest</a>}{name&&<form method="post" action="/api/auth/logout"><button className="textBtn">Sign out</button></form>}</div></main><Footer/></>
}
