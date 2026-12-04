import {Menu,UserRound,X} from "lucide-react";
import {useState} from "react";
export function Brand({home=false}:{home?:boolean}){
  return <a className="brand" href="/" aria-label="AutoMatchAI Home" aria-current={home?'page':undefined}>
    <svg viewBox="0 0 42 32" fill="none" width="39" height="31" aria-hidden="true"><path d="M2 26 18 5h7L13 22h7l6-8 12 12h-8l-4-4-3 4H6" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/></svg>
    <span>AutoMatch<span className="ai">AI</span></span>
  </a>;
}
export function Header({active='',user=''}:{active?:string,user?:string}){
  const [open,setOpen]=useState(false);
  const loginHref=active==='Car finder'?'/login?from=finder':active==='How it works'?'/login?from=method':'/login';
  return <header className={'siteHeader'+(open?' menuOpen':'')}><div className="navinner"><Brand home={active==='Home'}/>
    <nav id="site-navigation" aria-label="Main navigation" className={open?'opened':''}>
      {[['Car finder','/finder'],['How it works','/method'],['Collection','/#collection']].map(([label,path])=>
        <a key={label} href={path} onClick={()=>setOpen(false)} aria-current={active===label?'page':undefined}>{label}</a>)}
    </nav>
    <a className="signin" href={loginHref}><UserRound size={15}/>{user?'Account':'Sign in'}</a>
    <button type="button" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} aria-controls="site-navigation" onClick={()=>setOpen(!open)} className="roundButton menu">{open?<X size={19}/>:<Menu size={19}/>}</button>
  </div></header>
}
export function Footer(){return <footer><Brand/><a href="/method">About the model</a></footer>}
