'use client';

import {useRef,useState} from 'react';

type Kind='newsletter'|'restock';
type State='idle'|'busy'|'success'|'error';

export function useMarketingSubmission(){
 const [state,setState]=useState<State>('idle');
 const pending=useRef(false);
 async function submit(form:FormData,kind:Kind,variantId?:string){
  if(pending.current)return false;
  pending.current=true;
  setState('busy');
  try{
   const response=await fetch('/api/marketing',{
    method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(15000),
    body:JSON.stringify({kind,email:form.get('email'),consent:form.get('consent')==='on',...(kind==='restock'?{variant_id:variantId}:{})})
   });
   if(!response.ok)throw new Error('Unable to save');
   setState('success');
   return true;
  }catch{
   setState('error');
   return false;
  }finally{
   pending.current=false;
  }
 }
 return {state,submit,reset:()=>setState('idle')};
}
