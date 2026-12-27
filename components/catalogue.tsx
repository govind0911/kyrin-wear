'use client';
import {GlassButton} from '@/components/liquid-glass/glass-button';
import {useState,useEffect} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {MAX_CART_QUANTITY,money,type Product} from '@/lib/types';
import {useCart} from './store-shell';
import {SaveButton,RecentlyViewed,Restock} from './saved';
import type {Story} from '@/lib/editorial';
export function ProductCard({p}:{p:Product}) {
  return <div className="product-card"><Link className="es-prod" href={'/product/'+p.slug} prefetch={false}><div className="es-pimg">{(p.compare_at_paise||p.badge)&&<span className="es-badge">{p.compare_at_paise?'SALE':p.badge}</span>}{p.images[0]?<img src={p.images[0]} alt={p.name} loading="lazy" decoding="async"/>:<span className="image-placeholder">Image unavailable</span>}</div>
    <div className="es-pname">{p.name}</div><div className="es-prow"><span className="es-price">{money(p.price_paise)}</span>{p.compare_at_paise&&<span className="es-old">{money(p.compare_at_paise)}</span>}</div></Link><SaveButton product={p}/></div>;
}
export function Catalogue({products,categories,count,q,category,page,pageSize,sort}:{products:Product[];categories:string[];count:number;q:string;category:string;page:number;pageSize:number;sort:string}) {
  const [search,setSearch]=useState(q); const router=useRouter();
  useEffect(()=>setSearch(q),[q]);
  function href(term:string,cat:string,p=0) {
    const params=new URLSearchParams();
    if(term.trim()) params.set('q',term.trim());
    if(cat) params.set('category',cat);
    if(sort!=='newest') params.set('sort',sort);
    if(p) params.set('page',String(p));
    return '/'+(params.size?'?'+params.toString():'')+'#products';
  }
  return <section className="es-section" id="products"><div className="es-sechead"><div><h2>Explore the Collection</h2><p>Find pieces that speak your style.</p></div></div>
    <form className="es-search" onSubmit={e=>{e.preventDefault();router.push(href(search,category));}}>
      <input type="search" maxLength={80} placeholder="Search the collection…" aria-label="Search products" value={search} onChange={e=>setSearch(e.target.value)}/>
      <button type="submit" className="kw-search-submit" aria-label="Search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></svg></button>
    </form>
    <div className="es-cats">{['',...categories].map(c=><Link key={c} className={'es-cat '+(category===c?'active':'')} href={href(q,c)}>{c||'All'}</Link>)}</div>
    <label className="sort-control">Sort by <select value={sort} onChange={e=>{const u=new URL(href(q,category),window.location.origin);u.searchParams.set('sort',e.target.value);router.push(u.pathname+u.search+u.hash);}}><option value="newest">Newest</option><option value="price-asc">Price low to high</option><option value="price-desc">Price high to low</option></select></label>
    <div className="es-grid">{products.length?products.map(p=><ProductCard key={p.id} p={p}/>):<div className="es-none">No products found. Try another search or category.</div>}</div>
    {count>pageSize&&<div className="es-cats" style={{marginTop:24}}>
      {page>0&&<Link className="es-cat" href={href(q,category,page-1)}>Previous</Link>}
      <span>Page {page+1} of {Math.ceil(count/pageSize)}</span>
      {(page+1)*pageSize<count&&<Link className="es-cat" href={href(q,category,page+1)}>Next</Link>}
    </div>}
  </section>;
}
export function ProductDetail({p,others,preview,looks}:{p:Product;others:Product[];preview:boolean;looks:Story[]}) {
  const [image,setImage]=useState(0); const [qty,setQty]=useState(1); const [variant,setVariant]=useState((p.variants.find(v=>v.stock>0)||p.variants[0])?.id); const [added,setAdded]=useState(false); const [limitHit,setLimitHit]=useState(false);
  const {add}=useCart(); const v=p.variants.find(i=>i.id===variant);

  const [zoom,setZoom]=useState(false);
  const limit=Math.min(MAX_CART_QUANTITY,v?.stock||0);
  const labels:Record<string,string>={material:'Material',colour:'Colour',color:'Colour',finish:'Finish',size:'Size',style:'Style',buckle_design:'Buckle design'};
  const specs=Object.entries(p.specs).filter(([k,val])=>k in labels && (typeof val==='string'||typeof val==='number'||(Array.isArray(val)&&val.every(x=>typeof x==='string'||typeof x==='number'))));
  return <main className="product-page"><div className="crumbs"><Link href="/">Home</Link><span>/</span><Link href="/#products">Shop</Link><span>/</span><span>{p.name}</span></div>
    <div className="pwrap"><div><div className="mainimg">{p.images[image]?<button type="button" className="zoom-trigger" onClick={()=>setZoom(true)} aria-label="Zoom product image"><img src={p.images[image]} alt={p.name}/></button>:<span className="image-placeholder">Image unavailable</span>}</div><div className="thumbs">{p.images.map((src,i)=><button type="button" key={src+i} className={image===i?'selected':''} onClick={()=>setImage(i)} aria-label={'View image '+(i+1)} aria-pressed={image===i}><img src={src} alt=""/></button>)}</div>
      {zoom&&<div className="zoom-overlay" role="dialog" aria-modal="true" aria-label="Product image zoom" onKeyDown={e=>{if(e.key==='Escape')setZoom(false);}}><button type="button" className="kw-zoom-close" autoFocus onClick={()=>setZoom(false)}>Close ×</button><img src={p.images[image]} alt={p.name}/></div>}</div>
      <div className="pinfo"><div className="eyebrow">{p.category}</div><h1>{p.name}</h1><div className="detailprice">{money(p.price_paise)} {p.compare_at_paise&&<del>{money(p.compare_at_paise)}</del>}</div>
      <div className="product-description">{p.description.split(/\n+/).filter(Boolean).map((line,i)=><p key={i}>{line.replace(/\*\*/g,'')}</p>)}</div>
      {specs.length>0&&<div className="specs">{specs.map(([k,val])=><div key={k}><span>{labels[k]}</span><span>{Array.isArray(val)?val.join(', '):String(val)}</span></div>)}</div>}
      {p.variants.some(i=>i.size||i.colour)?<>
       {(['size','colour'] as const).map(field=>{const values=[...new Set(p.variants.map(i=>i[field]).filter((x):x is string=>!!x))];return values.length>0&&
        <label className="variant-label" key={field}>{field==='size'?'Size':'Colour'}<select value={v?.[field]||''} onChange={e=>{
         const matches=p.variants.filter(i=>i[field]===e.target.value);
         const next=matches.find(i=>i.stock>0&&i[field==='size'?'colour':'size']===v?.[field==='size'?'colour':'size'])||matches.find(i=>i.stock>0)||matches[0];
         if(next){setVariant(next.id);setQty(1);setAdded(false);setLimitHit(false);}
        }}>{values.map(x=><option key={x}>{x}</option>)}</select></label>;})}
       </>:p.variants.length>0&&<label className="variant-label">Variant <select value={variant} onChange={e=>{setVariant(e.target.value);setQty(1);setAdded(false);setLimitHit(false);}}>{p.variants.map(i=><option key={i.id} value={i.id}>{i.label}{!preview&&i.stock===0?' — Sold out':''}</option>)}</select></label>}
      <p className="stock-label">{preview?'Catalogue preview':limit?'In stock':'Out of stock'}</p>
      <div className="buyrow"><div className="quantity-control"><button type="button" aria-label="Decrease quantity" disabled={qty<=1} onClick={()=>setQty(q=>q-1)}>−</button><span aria-live="polite">{qty}</span><button type="button" aria-label="Increase quantity" disabled={qty>=limit} onClick={()=>setQty(q=>q+1)}>+</button></div>
      <GlassButton type="button" disabled={preview||!v||limit<qty} onClick={()=>{if(v){const ok=add({productId:p.id,variantId:v.id,name:p.name,image:p.images[0]||'',label:v.label,price:p.price_paise,qty,maxQty:limit});setAdded(ok);setLimitHit(!ok);}}}>Add to Cart</GlassButton></div>
      <SaveButton product={p}/><details className="product-accordion"><summary>Shipping & returns</summary><Link href="/returns">View return policy</Link></details>
      <details className="product-accordion"><summary>Size guide</summary><p>Available sizes are listed in the variant selector. Contact us for measurements.</p></details>
      {!preview&&v?.stock===0&&<Restock id={v.id}/>}
      {added&&<p role="status">Added to cart. <Link href="/cart"><u>View cart</u></Link></p>}
      {limitHit&&<p role="status">You’ve reached the available quantity for this item. <Link href="/cart"><u>Review cart</u></Link></p>}</div></div>
    {looks.length>0&&<section className="es-section"><div className="es-sechead"><h2>Complete the Look</h2></div>{looks.map(l=><p key={l.id}><Link className="text-link" href={'/edits/'+l.slug}>{l.title}</Link></p>)}</section>}
    {others.length>0&&<section className="es-section"><div className="es-sechead"><h2>Related Products</h2></div><div className="es-grid">{others.slice(0,4).map(i=><ProductCard key={i.id} p={i}/>)}</div></section>}<RecentlyViewed product={p}/></main>;
}
