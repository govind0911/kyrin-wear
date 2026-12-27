'use client';
import {useEffect} from 'react';

export function StoreMotion(){
 useEffect(()=>{
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
   const elements=Array.from(document.querySelectorAll<HTMLElement>('.es-statement,.es-features,.info-header,.prose,.contact-grid,.pwrap,.es-section'));
   const observer=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.isIntersecting){
       entry.target.classList.remove('motion-pending');
       entry.target.classList.add('motion-visible');
       observer.unobserve(entry.target);
     }
   },{threshold:0.08});
   for(const el of elements){
     if(el.getBoundingClientRect().top>window.innerHeight+40){
       el.classList.add('motion-pending');observer.observe(el);
     }
   }
   return ()=>{observer.disconnect();for(const el of elements)el.classList.remove('motion-pending','motion-visible');};
 },[]);
 return null;
}
