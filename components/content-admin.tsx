'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
type Item={id?:string;email?:string;kind:string;slug:string;title:string;body:string;image_path:string|null;product_ids:string[];published:boolean;starts_at:string|null};
const blank:Item={kind:'collection',slug:'',title:'',body:'',image_path:null,product_ids:[],published:false,starts_at:null};
export function ContentAdmin(){
 const [items,setItems]=useState<Item[]>([]),[edit,setEdit]=useState<Item|null>(null),[page,setPage]=useState(0),[count,setCount]=useState(0);
 const [error,setError]=useState(''),[sub,setSub]=useState(false),[loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false),[revision,setRevision]=useState(0),[message,setMessage]=useState('');
 const refresh=()=>setRevision(n=>n+1);
 useEffect(()=>{
  const controller=new AbortController();
  setLoading(true);setError('');
  async function load(){
   try{
    const r=await fetch('/api/admin/'+(sub?'subscribers':'content')+'?page='+page,{cache:'no-store',signal:controller.signal});
    const x=await r.json();if(!r.ok)throw Error(x.error||'Unable to load records');
    if(!controller.signal.aborted){setItems(x.items);setCount(x.count);}
   }catch(e){if(!controller.signal.aborted)setError(e instanceof Error?e.message:'Unable to load records');}
   finally{if(!controller.signal.aborted)setLoading(false);}
  }
  void load();return ()=>controller.abort();
 },[page,sub,revision]);
 async function post(path:string,body:unknown){const r=await fetch('/api/admin/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});const x=await r.json();if(!r.ok)throw Error(x.error||'Unable to save changes');return x;}
 async function save(){
  if(!edit||busy)return;
  setBusy(true);setError('');setMessage('');
  try{await post('content',edit);setEdit(null);setMessage('Content saved.');refresh();}
  catch(e){setError(e instanceof Error?e.message:'Unable to save changes');}
  finally{setBusy(false);}
 }
 async function remove(id?:string){
  if(!id||busy||!confirm('Delete this content?'))return;
  setBusy(true);setError('');setMessage('');
  try{await post('content',{id,remove:true});setMessage('Content deleted.');refresh();}
  catch(e){setError(e instanceof Error?e.message:'Unable to delete content');}
  finally{setBusy(false);}
 }
 function update(p:Partial<Item>){setEdit(old=>old?{...old,...p}:old);}
 return <main className="content-admin"><Link href="/admin">← Dashboard</Link><h1>Editorial & campaigns</h1>
 <div className="adm-actions"><button type="button" className="adm-secondary" disabled={busy} aria-pressed={!sub} onClick={()=>{setSub(false);setPage(0);setEdit(null);setMessage('');}}>Content</button><button type="button" className="adm-secondary" disabled={busy} aria-pressed={sub} onClick={()=>{setSub(true);setPage(0);setEdit(null);setMessage('');}}>Subscribers</button>
 {!sub&&<button type="button" className="adm-primary" disabled={busy} onClick={()=>{setEdit({...blank});setMessage('');}}>Add content</button>}</div>
 {error&&<p role="alert">{error}</p>}
 {message&&<p className="adm-notice" role="status">{message}</p>}
 {edit?<form className="adm-form adm-card" aria-busy={busy} onSubmit={e=>{e.preventDefault();void save();}}>
 <label>Type<select value={edit.kind} onChange={e=>update({kind:e.target.value})}>{['collection','journal','look','banner','brand'].map(k=><option key={k}>{k}</option>)}</select></label>
 <label>Title<input required value={edit.title} onChange={e=>update({title:e.target.value})}/></label>
 <label>URL slug<input required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={edit.slug} onChange={e=>update({slug:e.target.value})}/></label>
 <label>Story or campaign text<textarea rows={7} value={edit.body} onChange={e=>update({body:e.target.value})}/></label>
 <label>Image path<input value={edit.image_path||''} onChange={e=>update({image_path:e.target.value||null})} placeholder="/assets/..."/></label>
 <label>Upload campaign image<input type="file" accept="image/png,image/jpeg" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>3000000){setError('Image exceeds 3 MB');return;}setBusy(true);setError('');const reader=new FileReader();reader.onerror=()=>{setError('Unable to read image.');setBusy(false);};reader.onload=async()=>{try{const x=await post('content-image',{base64:String(reader.result).split(',')[1]});update({image_path:x.path});}catch(e){setError(e instanceof Error?e.message:'Unable to upload image');}finally{setBusy(false);}};reader.readAsDataURL(f);}}/></label>
 <label>Product UUIDs, separated by commas<input defaultValue={edit.product_ids.join(', ')} onChange={e=>update({product_ids:e.target.value.split(',').map(x=>x.trim()).filter(Boolean)})}/></label>
 <label>Launch time (local)<input type="datetime-local" defaultValue={edit.starts_at?new Date(new Date(edit.starts_at).getTime()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16):''} onChange={e=>update({starts_at:e.target.value?new Date(e.target.value).toISOString():null})}/></label>
 <label className="adm-check"><input type="checkbox" checked={edit.published} onChange={e=>update({published:e.target.checked})}/> Published</label>
 <button type="submit" className="adm-primary" disabled={busy}>{busy?'Working…':'Save'}</button><button type="button" className="adm-secondary" disabled={busy} onClick={()=>setEdit(null)}>Cancel</button></form>:
 <div className="adm-card" aria-busy={loading}>{loading?<p role="status">Loading records…</p>:error?<button type="button" className="adm-secondary" onClick={refresh}>Retry</button>:items.length?items.map(i=><div className="content-row" key={i.id}><span>{sub?i.email:i.title} · {sub?i.kind:i.kind+(i.published?' · Published':' · Draft')}</span>
 {!sub&&<><button type="button" className="adm-link" disabled={busy} onClick={()=>setEdit(i)}>Edit</button><button type="button" className="adm-link" disabled={busy} onClick={()=>void remove(i.id)}>Delete</button></>}</div>):<p>No records.</p>}</div>}
 {!edit&&!loading&&!error&&<div className="adm-actions"><button type="button" className="adm-secondary" disabled={!page||busy} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page+1}</span><button type="button" className="adm-secondary" disabled={(page+1)*50>=count||busy} onClick={()=>setPage(p=>p+1)}>Next</button></div>}</main>;
}
