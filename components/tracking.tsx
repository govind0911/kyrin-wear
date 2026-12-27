'use client';
import {GlassButton} from '@/components/liquid-glass/glass-button';
import {useEffect,useState} from 'react';
import {money} from '@/lib/types';
type Order={number:string;status:string;payment_status:string;payment_method:string;total_paise:number;created_at:string;order_items:{name:string;variant_label:string;qty:number}[]};
export function Tracking() {
  const [token,setToken]=useState(''); const [order,setOrder]=useState<Order|null>(null);
  const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  async function lookup(value:string) {
    setBusy(true);setError('');setOrder(null);
    try {
      const r=await fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:value.trim()})});
      const x=await r.json();if(!r.ok) throw new Error(x.error||'Order unavailable');setOrder(x);
    } catch(e){setError(e instanceof Error?e.message:'Order unavailable');} finally {setBusy(false);}
  }
  useEffect(()=>{
    const read=()=>{const value=window.location.hash.slice(1);if(value){setToken(value);void lookup(value);}};
    read();window.addEventListener('hashchange',read);return ()=>window.removeEventListener('hashchange',read);
  },[]);
  return <main className="wrap narrow"><h1>Track your order</h1>
    <form className="adminform" onSubmit={e=>{e.preventDefault();void lookup(token);}}>
      <label>Private tracking token<input value={token} onChange={e=>setToken(e.target.value)} required maxLength={120} autoComplete="off"/></label>
      <GlassButton type="submit" disabled={busy}>{busy?'Checking…':'Track order'}</GlassButton>
    </form>
    <p>Use the private tracking link shown after checkout. Keep it confidential.</p>
    {error&&<p role="alert">{error}</p>}
    {order&&<section className="panel" aria-live="polite"><h2>Order {order.number}</h2>
      <p>Status {order.status}</p><p>Payment {order.payment_status} · {order.payment_method}</p>
      {order.order_items.map((i,n)=><p key={n}>{i.name} · {i.variant_label} × {i.qty}</p>)}
      <b>Total {money(order.total_paise)}</b></section>}
  </main>;
}
