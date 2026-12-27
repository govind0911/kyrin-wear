'use client';
import {GlassButton} from '@/components/liquid-glass/glass-button';
import {GlassLink} from '@/components/glass-link';
import {useState,useEffect,useRef} from 'react';
import Link from 'next/link';
import {useCart} from './store-shell';
import {MAX_CART_QUANTITY,money} from '@/lib/types';
declare global { interface Window { Razorpay?: new (options:Record<string,unknown>)=>{open:()=>void} } }
export function Cart() {
  const {lines,change}=useCart(); const total=lines.reduce((s,i)=>s+i.price*i.qty,0);
  return <main className="wrap"><h1>Your Cart</h1>{!lines.length?<div className="es-empty"><p>Your cart is empty.</p><GlassLink href="/#products">Start Shopping</GlassLink></div>:
    <div className="cartlayout"><div>{lines.map(i=><div className="cartline" key={i.variantId}>{i.image&&<img src={i.image} alt={i.name}/>}<div><b>{i.name}</b><p>{money(i.price)} each</p></div><div className="qty"><button type="button" aria-label={'Decrease quantity of '+i.name} onClick={()=>change(i.variantId,i.qty-1)}>−</button><span aria-live="polite">{i.qty}</span><button type="button" aria-label={'Increase quantity of '+i.name} disabled={i.qty>=Math.min(MAX_CART_QUANTITY,i.maxQty??MAX_CART_QUANTITY)} onClick={()=>change(i.variantId,i.qty+1)}>+</button></div><div><b>{money(i.price*i.qty)}</b><button type="button" className="remove" onClick={()=>change(i.variantId,0)}>Remove</button></div></div>)}</div>
      <aside className="panel"><h2>Order Summary</h2><p>Subtotal {money(total)}</p><p>Shipping calculated at checkout</p><hr/><b>Total {money(total)}</b><p><GlassLink href="/checkout">Proceed to Checkout</GlassLink></p></aside></div>}</main>;
}
export function Checkout() {
  const {lines,clear}=useCart(); const [method,setMethod]=useState('cod'); const [enabled,setEnabled]=useState(false);
  const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const [number,setNumber]=useState('');
  const [testMode,setTestMode]=useState(true);
  const [token,setToken]=useState(''); const [quote,setQuote]=useState<{subtotal:number;shipping:number;total:number}|null>(null);
  const [refresh,setRefresh]=useState(0);
  const key=useRef('');
  useEffect(()=>{fetch('/api/payment-config').then(r=>r.json()).then(x=>{setEnabled(x.enabled);setTestMode(x.test);}).catch(()=>{});},[]);
  useEffect(()=>{
    let active=true; setQuote(null);
    if(lines.length) fetch('/api/quote',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({items:lines.map(i=>({variant_id:i.variantId,qty:i.qty}))})})
      .then(async r=>{const x=await r.json();if(!r.ok) throw new Error(x.error);return x;})
      .then(x=>{if(active){setQuote(x);setError('');}})
      .catch(e=>{if(active)setError(e.message||'Unable to calculate total');});
    return ()=>{active=false;};
  },[lines,refresh]);
  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('');
    const form=Object.fromEntries(new FormData(e.currentTarget)); if(!key.current) key.current=crypto.randomUUID();
    try {
      if(!quote) throw new Error('Refresh the order total before checkout');
      const res=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:key.current,customer:form,method,total:quote.total,items:lines.map(i=>({variant_id:i.variantId,qty:i.qty}))})});
      const x=await res.json(); if(!res.ok) throw new Error(x.error);
      setToken(x.token);
      if(method==='cod') {setNumber(x.number);clear();setBusy(false);return;}
      if(!window.Razorpay) await new Promise<void>((resolve,reject)=>{const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=()=>resolve();s.onerror=()=>reject(new Error('Payment checkout could not load'));document.head.appendChild(s);});
      const widget=new window.Razorpay!({key:x.keyId,order_id:x.providerOrder,amount:x.amount,currency:'INR',name:'Kyrin Wear',
        modal:{ondismiss:()=>setBusy(false)},handler:async (p:{razorpay_order_id:string;razorpay_payment_id:string;razorpay_signature:string})=>{
          try {
            const r=await fetch('/api/verify-payment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({order:p.razorpay_order_id,payment:p.razorpay_payment_id,signature:p.razorpay_signature})});
            if(r.ok) {setNumber(x.number);clear();} else setError('Payment confirmation is pending. Contact support before retrying.');
          } catch {setError('Payment confirmation is pending. Track your order before retrying.');}
          finally {setBusy(false);}
        }}); widget.open();
    } catch(err) {setError(err instanceof Error?err.message:'Checkout failed');setBusy(false);}
  }
  if(number) return <main className="wrap"><h1>Order confirmed</h1><p>Order {number}</p><p><GlassLink href={'/track#'+token}>Track your order</GlassLink></p><Link href="/">Continue Shopping</Link></main>;
  return <main className="wrap narrow"><h1>Checkout</h1>{!lines.length?<p>Your cart is empty. <Link href="/">Browse products</Link></p>:
    <form onSubmit={submit}><section className="panel"><h2>Order Summary</h2>{lines.map(i=><p key={i.variantId}>{i.name} × {i.qty}</p>)}
      {quote?<><p>Subtotal {money(quote.subtotal)}</p><p>Shipping {money(quote.shipping)}</p><b>Total {money(quote.total)}</b></>:<p>Availability and prices are being checked.</p>}
      <p><GlassButton type="button" onClick={()=>setRefresh(n=>n+1)}>Refresh total</GlassButton></p></section>
      <section className="panel"><h2>Shipping Details</h2><div className="formgrid">{[['name','Full name'],['phone','Phone number'],['email','Email (optional)'],['address','Address'],['city','City'],['state','State'],['zip','Postal code']].map(([n,l])=><label key={n}>{l}<input name={n} type={n==='email'?'email':'text'} required={n!=='email'} maxLength={n==='address'?300:100}/></label>)}<label>Notes (optional)<input name="notes" maxLength={500}/></label></div></section>
      <section className="panel"><h2>Payment Method</h2><label><input type="radio" checked={method==='cod'} onChange={()=>setMethod('cod')}/> Cash on Delivery</label>{enabled?<label><input type="radio" checked={method==='razorpay'} onChange={()=>setMethod('razorpay')}/> Razorpay {testMode?'test payment':'payment'}</label>:<p>Online payments are not configured.</p>}</section>
      {error&&<p role="alert">{error}</p>}{token&&<p><Link href={'/track#'+token}>Track pending order</Link></p>}<GlassButton type="submit" disabled={busy||!quote}>{busy?'Processing…':'Place Order'}</GlassButton></form>}</main>;
}
