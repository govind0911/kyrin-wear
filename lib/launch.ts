import 'server-only';
import {cache} from 'react';
import {configured,service} from './supabase';
export type Launch={open:boolean;date:string|null;instagram:string;shippingReady:boolean};
// cache(): layout and page share one lookup per request.
export const launchSettings=cache(async function():Promise<Launch>{
 const fallback:Launch={open:false,date:null,instagram:'https://instagram.com/kyrin.hearts',shippingReady:false};
 if(!configured())return fallback;
 try {
  const db=service();
  const {data,error}=await db.from('store_settings').select('data').eq('id',1).single();
  if(error||!data) {
   if(error)console.error('[launch] Store settings unavailable:',error.message);
   return fallback;
  }
  const d=data.data||{};
  let ready=false;
  if(d.launch_open===true&&d.shipping_ready===true&&d.payment_ready===true){
   const {count,error:inventoryError}=await db.from('product_variants').select('id,products!inner(id)',{count:'exact',head:true})
    .eq('active',true).gt('stock',0).eq('products.published',true).eq('products.launch_ready',true);
   ready=!inventoryError&&!!count;
   if(inventoryError)console.error('[launch] Inventory readiness check failed:',inventoryError.message);
  }
  return {open:ready,date:typeof d.launch_date==='string'?d.launch_date:null,
   instagram:typeof d.instagram==='string'&&/^https:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9._]+\/?$/.test(d.instagram)?d.instagram:fallback.instagram,
   shippingReady:d.shipping_ready===true};
 } catch(error) {
  // A missing or invalid optional Supabase configuration must not crash
  // the public storefront or its root layout.
  console.error('[launch] Store settings lookup failed:',error instanceof Error?error.message:'Unknown error');
  return fallback;
 }
});
