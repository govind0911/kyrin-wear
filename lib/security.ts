import 'server-only';
import {createHmac} from 'node:crypto';
export {signature} from './signatures';
import {service} from './supabase';
export function sameOrigin(req:Request) {
  const origin=req.headers.get('origin');
  return Boolean(origin && origin===new URL(process.env.APP_ORIGIN || 'http://localhost:3000').origin);
}
export async function boundedBody(req:Request,max=32768) {
  if(Number(req.headers.get('content-length')||0)>max) throw new Error('TOO_LARGE');
  const reader=req.body?.getReader(); if(!reader) return Buffer.alloc(0);
  const chunks:Buffer[]=[]; let size=0;
  for (;;) {const {done,value}=await reader.read(); if(done) break; size+=value.length;
    if(size>max) {await reader.cancel(); throw new Error('TOO_LARGE');} chunks.push(Buffer.from(value));}
  return Buffer.concat(chunks);
}
export async function limit(req:Request,scope:string,n:number) {
  if(!process.env.RATE_LIMIT_SECRET) throw new Error('CONFIG');
  const ip=(req.headers.get('x-forwarded-for')||'local').split(',')[0].trim();
  const bucket=createHmac('sha256',process.env.RATE_LIMIT_SECRET).update(scope+':'+ip).digest('hex');
  const {data,error}=await service().rpc('take_rate_limit',{p_bucket:bucket,p_limit:n,p_seconds:60});
  if(error) throw new Error('CONFIG'); return data===true;
}
export function paymentsEnabled() {
  const key=process.env.RAZORPAY_KEY_ID||'';
  const mode=(process.env.RAZORPAY_TEST_ENABLED==='true' && key.startsWith('rzp_test_')) ||
    (process.env.RAZORPAY_LIVE_ENABLED==='true' && process.env.RAZORPAY_LIVE_VERIFIED==='true' && key.startsWith('rzp_live_'));
  return mode && !!process.env.RAZORPAY_KEY_SECRET && !!process.env.RAZORPAY_WEBHOOK_SECRET;
}
export async function razor(path:string,body?:unknown) {
  if(!paymentsEnabled()) throw new Error('PAYMENTS_DISABLED');
  const auth=Buffer.from(process.env.RAZORPAY_KEY_ID+':'+process.env.RAZORPAY_KEY_SECRET).toString('base64');
  const res=await fetch('https://api.razorpay.com/v1/'+path,{method:body?'POST':'GET',
    headers:{Authorization:'Basic '+auth,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(!res.ok) throw new Error('PROVIDER'); return res.json();
}
