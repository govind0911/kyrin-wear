'use client';
import {GlassButton} from '@/components/liquid-glass/glass-button';
import {useEffect,useSyncExternalStore,useState} from 'react';
import Link from 'next/link';
import type {Product} from '@/lib/types';
import {useMarketingSubmission} from './use-marketing-submission';
import {LaunchSignup} from './launch-signup';
const key='kw-saved';
function read(){try{return localStorage.getItem(key)||'[]';}catch{return '[]';}}
function subscribe(fn:()=>void){window.addEventListener('storage',fn);window.addEventListener('kw-change',fn);return ()=>{window.removeEventListener('storage',fn);window.removeEventListener('kw-change',fn);};}
function items(raw:string):Product[]{try{return JSON.parse(raw);}catch{return [];}}
function write(list:Product[]){try{localStorage.setItem(key,JSON.stringify(list));window.dispatchEvent(new Event('kw-change'));}catch{}}
export function SaveButton({product:p}:{product:Product}){
 const raw=useSyncExternalStore(subscribe,read,()=> '[]');const saved=items(raw).some(x=>x.id===p.id);
 return <button type="button" className="save-button" aria-label={saved?'Remove from wishlist':'Save to wishlist'} aria-pressed={saved}
 onClick={()=>write(saved?items(read()).filter(x=>x.id!==p.id):[p,...items(read()).filter(x=>x.id!==p.id)].slice(0,100))}>{saved?'♥':'♡'}</button>;
}
export function SavedList(){
 const raw=useSyncExternalStore(subscribe,read,()=> '[]');
 return <main className="edit-page"><div className="edit-heading"><span className="eyebrow">Your collection</span><h1>Wishlist</h1></div>
 {items(raw).length?<div className="es-grid">{items(raw).map(p=><div className="saved-tile" key={p.id}><Link href={'/product/'+p.slug}>{p.images[0]&&<img src={p.images[0]} alt={p.name}/>}<strong>{p.name}</strong></Link><SaveButton product={p}/></div>)}</div>:<p>Save pieces while browsing to see them here.</p>}</main>;
}
export function RecentlyViewed({product:p}:{product:Product}){
 const [recent,setRecent]=useState<Product[]>([]);
 useEffect(()=>{try{const old=items(localStorage.getItem('kw-recent')||'[]').filter(x=>x.id!==p.id);setRecent(old.slice(0,4));localStorage.setItem('kw-recent',JSON.stringify([p,...old].slice(0,8)));}catch{}},[p]);
 return recent.length?<section className="es-section"><div className="es-sechead"><h2>Recently viewed</h2></div><div className="es-grid">{recent.map(x=><Link className="saved-tile" key={x.id} href={'/product/'+x.slug}>{x.images[0]&&<img src={x.images[0]} alt={x.name}/>}<strong>{x.name}</strong></Link>)}</div></section>:null;
}
export function Restock({id}:{id:string}){
 const {state,submit,reset}=useMarketingSubmission();
 if(state==='success')return <div className="restock-form"><p role="status">Your request has been recorded.</p><GlassButton type="button" onClick={reset}>Request another alert</GlassButton></div>;
 return <form className="restock-form" aria-busy={state==='busy'} onSubmit={e=>{e.preventDefault();void submit(new FormData(e.currentTarget),'restock',id);}}>
 <label>Email<input type="email" name="email" required/></label><label><input type="checkbox" name="consent" required/> I agree to receive a restock notification.</label>
 <GlassButton type="submit" disabled={state==='busy'}>{state==='busy'?'Saving…':'Request restock alert'}</GlassButton>{state==='error'&&<p role="alert">Unable to save your request. Please try again.</p>}</form>;
}
export function Newsletter(){
 return <LaunchSignup variant="store"/>;
}
