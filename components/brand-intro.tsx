'use client';
import {useEffect,useState} from 'react';
import {BrandLoading} from './brand-loading';

export function BrandIntro(){
 const [phase,setPhase]=useState<'hidden'|'visible'|'leaving'>('hidden');
 useEffect(()=>{
  if(document.readyState==='complete')return;
  let shown=false;
  let finished=false;
  let exitTimer:number|undefined;
  let safetyTimer:number|undefined;
  const finish=()=>{
   if(finished)return;
   finished=true;
   window.clearTimeout(reveal);
   window.clearTimeout(safetyTimer);
   if(shown){setPhase('leaving');exitTimer=window.setTimeout(()=>setPhase('hidden'),280);}
  };
  const reveal=window.setTimeout(()=>{if(!finished){shown=true;setPhase('visible');}},300);
  safetyTimer=window.setTimeout(finish,4500);
  window.addEventListener('load',finish,{once:true});
  return ()=>{window.clearTimeout(reveal);window.clearTimeout(exitTimer);window.clearTimeout(safetyTimer);window.removeEventListener('load',finish);};
 },[]);
 return phase==='hidden'?null:<BrandLoading leaving={phase==='leaving'}/>;
}
