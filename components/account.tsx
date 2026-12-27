'use client';
import {GlassButton} from '@/components/liquid-glass/glass-button';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {createBrowserClient} from '@supabase/ssr';
import {money} from '@/lib/types';
type Order={number:string;status:string;payment_status:string;payment_method:string;total_paise:number;created_at:string;order_items:{name:string;variant_label:string;qty:number}[]};
function client(){return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL||'',process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||'');}
export function Account(){
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[signed,setSigned]=useState(false);
 const [signup,setSignup]=useState(false);
 const [orders,setOrders]=useState<Order[]>([]),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 async function load(){const u=await client().auth.getUser();if(!u.data.user){setSigned(false);return;}setSigned(true);setEmail(u.data.user.email||'');
 const r=await fetch('/api/account/orders',{cache:'no-store'});const x=await r.json();if(r.ok)setOrders(x.orders||[]);else setMessage(x.error||'Could not load orders.');}
 useEffect(()=>{void load();},[]);
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setMessage('');
 const c=client();const r=signup?await c.auth.signUp({email,password}):await c.auth.signInWithPassword({email,password});
 if(r.error)setMessage(r.error.message);else if(signup&&!r.data.session)setMessage('Check your email to confirm your account.');else await load();setBusy(false);}
 async function logout(){await client().auth.signOut();setSigned(false);setOrders([]);setPassword('');}
 return <main className="account-page"><div className="account-heading"><span className="eyebrow">KYRIN WEAR / ACCOUNT</span><h1>{signed?'Your orders':'Sign in'}</h1></div>
 {!signed?<><p>Sign in to view orders placed with your account email. Guest orders remain available through their private tracking links.</p>
 <form className="account-form" onSubmit={e=>void submit(e)}><label>Email<input type="email" value={email} required onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" value={password} minLength={8} required onChange={e=>setPassword(e.target.value)}/></label>
 <GlassButton type="submit" disabled={busy}>{signup?'Create account':'Sign in'}</GlassButton><GlassButton type="button" disabled={busy} onClick={()=>setSignup(v=>!v)}>{signup?'Already have an account? Sign in':'Create account'}</GlassButton></form></>
 :<><p>Signed in as {email} <GlassButton type="button" onClick={()=>void logout()}>Sign out</GlassButton></p>
 {orders.length?orders.map(o=><section className="panel" key={o.number}><div className="account-order-head"><h2>{o.number}</h2><span className="adm-badge">{o.status}</span></div><p>{new Date(o.created_at).toLocaleDateString()} · {o.payment_status} · {money(o.total_paise)}</p>{o.order_items.map((i,n)=><p key={n}>{i.name} · {i.variant_label} × {i.qty}</p>)}<Link href="/track">Track an order</Link></section>):<p>No orders are linked to this account yet.</p>}
 <p>Manage saved items in your <Link href="/wishlist">wishlist</Link>. Shipping addresses are entered at checkout.</p></>}
 {message&&<p role="status">{message}</p>}</main>;
}
