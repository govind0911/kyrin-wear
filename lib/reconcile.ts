import 'server-only';
import {service} from './supabase';
import {razor,paymentsEnabled} from './security';
import {classifyPayments} from './payment-state';
export async function reconcileOrder(id:string, supplied?:string) {
  if(!paymentsEnabled()) throw new Error('PAYMENTS_DISABLED');
  const db=service();
  const {data:o,error}=await db.from('orders').select('id,number,total_paise,payment_method,payment_status,status,payment_setup_started,payments(provider_order_id)').eq('id',id).single();
  if(error||!o||o.payment_method!=='razorpay'||o.status==='cancelled') throw new Error('INVALID_ORDER');
  const related=o.payments as unknown as {provider_order_id:string}|{provider_order_id:string}[]|null;
  const existing=Array.isArray(related)?related[0]?.provider_order_id:related?.provider_order_id;
  let provider=existing||supplied;
  if(!provider && o.payment_setup_started) {
    // A timed-out create may have succeeded. Look up its unique receipt.
    const found=await razor('orders?receipt='+encodeURIComponent(o.number)+'&count=100');
    if(!Array.isArray(found.items)) throw new Error('PROVIDER');
    const exact=found.items.filter((r:{receipt:string})=>r.receipt===o.number);
    if(exact.length>1) throw new Error('PROVIDER_MISMATCH');
    provider=exact[0]?.id;
  }
  if(existing&&supplied&&existing!==supplied) throw new Error('PROVIDER_MISMATCH');
  if(!provider) return {state:'manual_review'};
  if(!/^order_[A-Za-z0-9]+$/.test(provider)) throw new Error('INVALID_PROVIDER');
  const remote=await razor('orders/'+provider);
  if(remote.id!==provider||remote.receipt!==o.number||remote.amount!==o.total_paise||remote.currency!=='INR')
    throw new Error('PROVIDER_MISMATCH');
  const attached=await db.rpc('attach_provider_order',{p_id:id,p_provider:provider,p_amount:o.total_paise});
  if(attached.error||!attached.data) throw new Error('DATABASE');
  const list=await razor('orders/'+provider+'/payments');
  if(!Array.isArray(list.items)) throw new Error('PROVIDER');
  const result=classifyPayments(list.items,provider,o.total_paise);
  if(result.state==='captured') {
      const r=await db.rpc('record_captured_payment',{p_provider_order:provider,p_payment:result.payment,p_amount:o.total_paise,p_event:null});
      if(r.error) throw new Error('DATABASE');
      return {state:'captured'};
  }
  // Failed attempts and authorisations may be followed by a late capture.
  return {state:result.state};
}
export async function recoveryBatch() {
  const db=service(); const cutoff=new Date(Date.now()-5*60000).toISOString();
  const {data,error}=await db.from('orders').select('id,created_at,payment_setup_started').eq('payment_method','razorpay')
    .eq('payment_status','unpaid').eq('status','pending')
    .or('payment_checked_at.is.null,payment_checked_at.lt.'+cutoff)
    .order('payment_checked_at',{ascending:true,nullsFirst:true}).limit(2);
  if(error) throw new Error('DATABASE');
  const results=[];
  for(const o of data||[]) {
    let state='review';
    try {
      if(!o.payment_setup_started && Date.parse(o.created_at)<Date.now()-30*60000) {
        const r=await db.rpc('cancel_unpaid_order',{p_id:o.id});
        if(r.error) throw new Error('DATABASE');
        state=r.data?'released':'review';
      } else state=(await reconcileOrder(o.id)).state;
    } catch {state='review';}
    await db.from('orders').update({payment_checked_at:new Date().toISOString()}).eq('id',o.id);
    results.push({id:o.id,state});
  }
  return results;
}
