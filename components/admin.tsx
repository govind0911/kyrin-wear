'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {money} from '@/lib/types';
import {GlassButton} from './liquid-glass/glass-button';
import {GlassInput} from './liquid-glass/glass-input';
import {BrandLockup} from './brand';
import {Switch} from './liquid-glass/controls/Switch';

type Row=Record<string,any>;
const tabs=['Overview','Orders','Products','Inventory','Images','Categories','Customers','Settings','Audit'] as const;
type Tab=typeof tabs[number];
const paths:Record<Tab,string>={
 Overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 Orders:'M5 3h14v18l-3-2-4 2-4-2-3 2z M8 8h8 M8 12h8',
 Products:'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10',
 Inventory:'M3 6h18v4H3z M5 10v11h14V10 M9 14h6',
 Images:'M3 4h18v16H3z M3 16l5-5 4 4 3-3 6 6 M15 8h.01',
 Categories:'M3 5h7l2 3h9v12H3z',
 Customers:'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 M20 8v6 M17 11h6',
 Settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2',
 Audit:'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5'
};
function Icon({tab}:{tab:Tab}){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[tab]}/></svg>}
async function request(path:string,body?:unknown) {
 const r=await fetch('/api/'+path,body===undefined?{cache:'no-store',signal:AbortSignal.timeout(15000)}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const x=await r.json();
 if(!r.ok) throw Object.assign(new Error(x.error||'Request failed'),{status:r.status});
 return x;
}
function Badge({children}:{children:React.ReactNode}){return <span className="adm-badge">{children}</span>}
function Empty({children}:{children:React.ReactNode}){return <div className="adm-empty">{children}</div>}
function LaunchSwitch({name,label,initial}:{name:string;label:string;initial:boolean}){
 const [checked,setChecked]=useState(initial);
 return <div className="kw-launch-switch"><Switch label={label} checked={checked} onChange={setChecked} color="#000000"/>
   <input type="hidden" name={name} value={checked?'on':''}/></div>;
}
export function Admin(){
 const [tab,setTab]=useState<Tab>('Overview'),[data,setData]=useState<Row|null>(null);
 const [auth,setAuth]=useState<'checking'|'in'|'out'>('checking'),[busy,setBusy]=useState(false);
 const [message,setMessage]=useState(''),[error,setError]=useState(''),[search,setSearch]=useState(''),[status,setStatus]=useState('');
 const [page,setPage]=useState(0),[edit,setEdit]=useState<Row|null>(null),[order,setOrder]=useState<Row|null>(null),[link,setLink]=useState('');
 const sequence=useRef(0);
 async function load(){
   const seq=++sequence.current;
   try{
     const q=new URLSearchParams({tab,page:String(page),search,status:tab==='Orders'?status:''});
     const result=await request('admin/data?'+q);
     if(seq!==sequence.current)return;
     setData(result);setAuth('in');setError('');
   }catch(e){
     if(seq!==sequence.current)return;
     if((e as Error & {status?:number}).status===401||(e as Error & {status?:number}).status===403){setAuth('out');setData(null);}
     else {setError((e as Error).message);if(!data)setAuth('out');}
   }
 }
 useEffect(()=>{const timer=setTimeout(()=>void load(),200);return ()=>{clearTimeout(timer);sequence.current++;};},[tab,page,search,status]);
 function navigate(t:Tab){setTab(t);setPage(0);setSearch('');setStatus('');setEdit(null);setOrder(null);setMessage('');setError('');setLink('');}
 async function action(path:string,body:unknown){
   setBusy(true);setError('');setMessage('');
   try{const r=await request(path,body);setMessage(r.state?'Payment state: '+r.state:'Changes saved.');setEdit(null);setOrder(null);await load();}
   catch(e){setError((e as Error).message);}finally{setBusy(false);}
 }
 async function login(e:React.FormEvent<HTMLFormElement>){
   e.preventDefault();setBusy(true);setError('');
   try{await request('login',Object.fromEntries(new FormData(e.currentTarget)));setAuth('in');await load();}
   catch(e){setError((e as Error).message);}finally{setBusy(false);}
 }
 async function logout(){try{await request('logout',{});setData(null);setAuth('out');navigate('Overview');}catch(e){setError((e as Error).message);}}
 async function revoke(id:string){
   if(!window.confirm('Revoke the current tracking link and issue a replacement?'))return;
   try{const r=await request('admin/revoke-tracking',{id});setLink(window.location.origin+'/track#'+r.token);setMessage('Replacement link created.');}
   catch(e){setError((e as Error).message);}
 }
 if(auth==='checking')return <main className="adm-login"><div className="adm-login-card kw-loading" role="status"><div className="adm-brand"><BrandLockup/></div><div className="adm-rule"/><span className="kw-spinner"/> Loading workspace…</div></main>;
 if(auth==='out')return <main className="adm-login"><div className="adm-login-card"><Link href="/" className="adm-brand"><BrandLockup/></Link><div className="adm-rule"/><h1>Owner sign in</h1><p>Access the store administration workspace.</p>
   <form className="adm-form" onSubmit={login}><label>Email<input name="email" type="email" required autoComplete="username"/></label><label>Password<input name="password" type="password" required autoComplete="current-password"/></label>
   {error&&<p role="alert">{error}</p>}<GlassButton type="submit" material="tinted" surface="hybrid" className="kw-glass-action" disabled={busy}>{busy?'Signing in…':'Sign in'}</GlassButton></form><Link href="/" className="adm-back">← Return to storefront</Link></div></main>;
 const products:Row[]=data?.products||[],orders:Row[]=data?.orders||[];
 const title=edit?(edit.id?'Edit product':'Add product'):order?'Order details':tab==='Overview'?'Dashboard overview':tab;
const descriptions:Record<Tab,string>={Overview:'Store activity and inventory at a glance.',Orders:'Review orders, payments and fulfilment.',Products:'Manage the products shown in your storefront.',Inventory:'Manage stock for each product variant.',Images:'Manage product gallery images and their order.',Categories:'Review and rename product categories.',Customers:'Customer order summaries from completed and active orders.',Settings:'Configure store details and shipping.',Audit:'Review recorded administration activity.'};
 return <div className="admin-app"><aside className="adm-sidebar"><Link href="/" className="adm-brand"><BrandLockup/></Link><div className="adm-sidebar-caption">Store administration</div>
   <nav aria-label="Administration">{tabs.map(t=><button type="button" key={t} className={tab===t?'adm-nav active':'adm-nav'} onClick={()=>navigate(t)} aria-current={tab===t?'page':undefined}><Icon tab={t}/><span>{t}</span></button>)}</nav>
   <Link className="adm-nav" href="/admin/content">Editorial & campaigns</Link>
   <div className="adm-sidebar-bottom"><Link href="/">View storefront ↗</Link><button type="button" onClick={()=>void logout()}>Sign out</button></div></aside>
 <main className="adm-main"><div className="adm-top"><span>Store workspace</span><span>Owner access</span></div>
   <header className="adm-heading"><div><div className="adm-kicker">KYRIN WEAR / {tab}</div><h1>{title}</h1><p>{edit?'Update product information and publishing status.':order?'Review the order and its current state.':descriptions[tab]}</p></div>
    {tab==='Products'&&!edit&&<button type="button" className="adm-primary" onClick={()=>setEdit({})}>+ Add product</button>}
    {(edit||order)&&<button type="button" className="adm-secondary" onClick={()=>{setEdit(null);setOrder(null);}}>← Back to {tab.toLowerCase()}</button>}</header>
   {message&&<p className="adm-notice" role="status">{message}</p>}{error&&<p role="alert">{error}</p>}
   {link&&<label className="adm-private">Private replacement tracking link<input readOnly value={link} onFocus={e=>e.target.select()}/></label>}
   {!data&&<Empty>Loading store data…</Empty>}
   {data&&edit&&<ProductForm key={edit.id||'new'} initial={edit} save={x=>void action('admin/product',x)} busy={busy}/>}
   {data&&order&&<section className="adm-card"><h2>{order.number}</h2><div className="adm-detail-grid">
     <div><h3>Customer</h3><p>{order.customer?.name}</p><p>{order.customer?.phone}</p><p>{order.customer?.email}</p><p>{[order.customer?.address,order.customer?.city,order.customer?.state,order.customer?.zip].filter(Boolean).join(', ')}</p></div>
     <div><h3>Order status</h3><p><Badge>{order.status}</Badge></p><p>{order.payment_method} · {order.payment_status}</p><p>Total {money(order.total_paise)}</p></div></div>
     <h3>Items</h3>{(order.order_items||[]).map((i:Row)=><p key={i.id}>{i.name} · {i.variant_label} × {i.qty}</p>)}
     <div className="adm-actions">{(['processing','shipped','delivered','cancelled'] as const).map(s=><button type="button" className="adm-secondary" key={s} disabled={busy} onClick={()=>{if(s!=='cancelled'||window.confirm('Cancel this order if it is safe to do so?'))void action('admin/order',{id:order.id,status:s});}}>{s}</button>)}
       <button type="button" className="adm-secondary" onClick={()=>void revoke(order.id)}>Replace tracking link</button></div>
     {order.payment_method==='razorpay'&&order.payment_status==='unpaid'&&<ReconcileForm id={order.id} run={x=>void action('admin/reconcile',x)}/>}</section>}
   {data&&!edit&&!order&&<>
    {tab==='Overview'&&<><div className="adm-metrics">{[['Products',data.summary?.products,'Products'],['Orders',data.summary?.orders,'Orders'],['Pending orders',data.summary?.pending,'Orders'],['Low-stock variants',data.summary?.low,'Inventory']].map(([label,value,dest])=><button type="button" className="adm-metric" key={String(label)} onClick={()=>navigate(dest as Tab)}><span>{label}</span><strong>{value??'—'}</strong><small>View {String(dest).toLowerCase()} →</small></button>)}</div>
      <section className="adm-card"><h2>Store management</h2><p>Use the navigation to manage the catalogue, fulfil orders and update store settings.</p></section></>}
    {['Orders','Products','Categories'].includes(tab)&&<div className="adm-toolbar"><GlassInput type="search" className="kw-admin-search" placeholder={tab==='Orders'?'Search order number or customer':'Search products or categories'} value={search} onValueChange={value=>{setSearch(value);setPage(0);}} aria-label="Search records"/>
      {tab==='Orders'&&<select aria-label="Filter order status" value={status} onChange={e=>{setStatus(e.target.value);setPage(0);}}><option value="">All statuses</option>{['pending','processing','shipped','delivered','cancelled'].map(s=><option key={s}>{s}</option>)}</select>}</div>}
    {tab==='Products'&&<Table headings={['Product','Category','Price','Stock','Status','Actions']} rows={products.map(p=>{
      const stock=(p.product_variants||[]).filter((v:Row)=>v.active).reduce((n:number,v:Row)=>n+v.stock,0);
      return [<strong>{p.name}</strong>,p.category,money(p.price_paise),stock,<Badge>{p.published?'Published':'Draft'}</Badge>,<div className="adm-actions">
       <button type="button" className="adm-link" onClick={()=>setEdit(p)}>Edit</button><label className="adm-link">Upload image<input hidden type="file" accept="image/png,image/jpeg" onChange={e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>3000000){setError('Image must be under 3 MB.');return;}const r=new FileReader();r.onload=()=>void action('admin/upload',{product_id:p.id,base64:String(r.result).split(',')[1]});r.readAsDataURL(f);}}/></label>
       <button type="button" className="adm-link" onClick={()=>{if(window.confirm('Permanently delete this unused product?'))void action('admin/product-delete',{id:p.id});}}>Delete</button></div>];})}/>}
    {tab==='Orders'&&<Table headings={['Order','Customer','Total','Payment','Status','']} rows={orders.map(o=>[<strong>{o.number}</strong>,o.customer?.name,money(o.total_paise),o.payment_status,<Badge>{o.status}</Badge>,<button type="button" className="adm-link" onClick={()=>setOrder(o)}>View details</button>])}/>}
    {tab==='Customers'&&<Table headings={['Customer','Phone','Orders','Total spent','Last order']} rows={(data.customers||[]).map((c:Row)=>[<><strong>{c.name}</strong><br/>{c.email}</>,c.phone,c.orders,money(c.lifetime_paise),new Date(c.last_order).toLocaleDateString()])}/>}
    {tab==='Inventory'&&<><VariantForm save={x=>void action('admin/variant',x)}/><Table headings={['Product','Variant','Stock','Status','Actions']} rows={(data.product_variants||[]).map((v:Row)=>[v.products?.name,v.label,v.stock,<Badge>{v.active?'Active':'Inactive'}</Badge>,<VariantForm initial={v} save={x=>void action('admin/variant',x)}/>])}/></>}
    {tab==='Images'&&<Table headings={['Product','Image path','Position','Actions']} rows={(data.product_images||[]).map((i:Row)=>[i.products?.name,i.path,
     <form className="adm-inline" onSubmit={e=>{e.preventDefault();void action('admin/image',{id:i.id,position:Number(new FormData(e.currentTarget).get('position'))});}}><input name="position" type="number" min="0" defaultValue={i.position} aria-label="Gallery position" required/><button type="submit" className="adm-link">Save</button></form>,
     <button type="button" className="adm-link" onClick={()=>{if(window.confirm('Remove this image?'))void action('admin/image',{id:i.id,remove:true});}}>Remove</button>])}/>}
    {tab==='Categories'&&<section className="adm-card"><h2>Categories on this page</h2><p>{[...new Set(products.map(p=>p.category))].join(' · ')||'No categories found.'}</p>
      <form className="adm-form" onSubmit={e=>{e.preventDefault();void action('admin/category',Object.fromEntries(new FormData(e.currentTarget)));}}>
       <label>Existing category<input name="from" required/></label><label>New name<input name="to" required/></label><button className="adm-primary" disabled={busy}>Rename category</button></form></section>}
    {tab==='Settings'&&<section className="adm-card"><h2>Store settings</h2><form className="adm-form" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void action('admin/settings',{shipping_paise:Math.round(Number(f.get('shipping'))*100),data:{store_name:f.get('name'),launch_open:f.get('launch_open')==='on',shipping_ready:f.get('shipping_ready')==='on',payment_ready:f.get('payment_ready')==='on',launch_date:f.get('launch_date')||null,instagram:f.get('instagram')}});}}>
      <label>Store name<input name="name" defaultValue={data.store_settings[0]?.data?.store_name||'KYRIN WEAR'} required/></label>
      <label>Shipping fee (INR)<input name="shipping" type="number" min="0" step=".01" defaultValue={data.store_settings[0]?.shipping_paise/100} required/></label>
      <LaunchSwitch name="launch_open" label="Open store for purchases" initial={!!data.store_settings[0]?.data?.launch_open}/>
      <LaunchSwitch name="shipping_ready" label="Shipping configured" initial={!!data.store_settings[0]?.data?.shipping_ready}/>
      <LaunchSwitch name="payment_ready" label="Payment methods configured" initial={!!data.store_settings[0]?.data?.payment_ready}/>
      <label>Launch date (optional)<input type="date" name="launch_date" defaultValue={data.store_settings[0]?.data?.launch_date||''}/></label>
      <label>Instagram URL<input type="url" name="instagram" required defaultValue={data.store_settings[0]?.data?.instagram||'https://instagram.com/kyrin.hearts'}/></label>
      <button type="submit" className="adm-primary" disabled={busy}>Save settings</button></form></section>}
    {tab==='Audit'&&<Table headings={['Date','Action','Table','Record']} rows={(data.audit_log||[]).map((a:Row)=>[new Date(a.at).toLocaleString(),a.action,a.table_name,a.row_id])}/>}
    {!['Overview','Settings'].includes(tab)&&<div className="adm-pagination"><span>{data.count} results · Page {page+1}</span><div className="adm-actions"><button type="button" className="adm-secondary" disabled={!page} onClick={()=>setPage(p=>p-1)}>Previous</button><button type="button" className="adm-secondary" disabled={(page+1)*50>=data.count} onClick={()=>setPage(p=>p+1)}>Next</button></div></div>}
   </>}
 </main></div>;
}
function Table({headings,rows}:{headings:string[];rows:React.ReactNode[][]}){
 if(!rows.length)return <Empty>No records found.</Empty>;
 return <div className="adm-table-wrap"><table className="adm-table"><thead><tr>{headings.map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>;
}
function ProductForm({initial:p,save,busy}:{initial:Row;save:(x:unknown)=>void;busy:boolean}){
  return <section className="adm-card"><form className="adm-form" onSubmit={e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget));save({id:p.id,data:{name:f.name,slug:f.slug,description:f.description,category:f.category,price_paise:Math.round(Number(f.price)*100),compare_at_paise:f.compare?Math.round(Number(f.compare)*100):null,published:f.published==='on',launch_ready:f.launch_ready==='on',badge:f.badge||null,specs:p.specs||{}}});}}>
 <div className="adm-form-grid">{[['name','Product name'],['slug','URL slug'],['category','Category']].map(([k,l])=><label key={k}>{l}<input name={k} required defaultValue={p[k]||''}/></label>)}
 <label>Price (INR)<input name="price" type="number" min=".01" step=".01" required defaultValue={p.price_paise?p.price_paise/100:''}/></label>
 <label>Compare-at price (INR)<input name="compare" type="number" min=".01" step=".01" defaultValue={p.compare_at_paise?p.compare_at_paise/100:''}/></label>
 <label>Badge<input name="badge" maxLength={30} defaultValue={p.badge||''}/></label></div>
 <label>Description<textarea name="description" rows={7} required defaultValue={p.description||''}/></label>
 <label className="adm-check"><input name="published" type="checkbox" defaultChecked={p.published??false}/> Published</label>
  <label className="adm-check"><input name="launch_ready" type="checkbox" defaultChecked={p.launch_ready??false}/> Include in launch collection</label>
 <button className="adm-primary" disabled={busy}>Save product</button></form></section>;
}
function VariantForm({initial,save}:{initial?:Row;save:(x:unknown)=>void}){
 const [products,setProducts]=useState<Row[]>([]),[search,setSearch]=useState('');
 useEffect(()=>{if(initial)return;const t=setTimeout(()=>{request('admin/product-options?'+new URLSearchParams({search})).then(setProducts).catch(()=>{});},200);return ()=>clearTimeout(t);},[search,initial]);
 return <form className={initial?'adm-inline':'adm-form adm-card'} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);save({id:initial?.id,product_id:initial?.product_id||f.get('product_id'),label:f.get('label'),stock:Number(f.get('stock')),active:f.get('active')==='on',size:f.get('size')||null,colour:f.get('colour')||null});}}>
 {!initial&&<><h2>Add variant</h2><label>Find product<input value={search} onChange={e=>setSearch(e.target.value)}/></label><label>Product<select name="product_id" required>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label></>}
 <label>Variant<input name="label" defaultValue={initial?.label||'Default'} required/></label><label>Stock<input name="stock" type="number" min="0" defaultValue={initial?.stock||0} required/></label>
 <label>Size<input name="size" maxLength={40} defaultValue={initial?.size||''}/></label><label>Colour<input name="colour" maxLength={60} defaultValue={initial?.colour||''}/></label>
 <label className="adm-check"><input type="checkbox" name="active" defaultChecked={initial?.active??true}/> Active</label><button className={initial?'adm-link':'adm-primary'}>Save variant</button></form>;
}
function ReconcileForm({id,run}:{id:string;run:(x:unknown)=>void}){
 return <form className="adm-form" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);run({id,providerOrder:f.get('providerOrder')||undefined});}}>
 <label>Razorpay order ID if setup was interrupted<input name="providerOrder" placeholder="order_…"/></label><button className="adm-secondary">Check payment with Razorpay</button></form>;
}
