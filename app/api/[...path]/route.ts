import {NextResponse} from 'next/server';
import {launchSettings} from '@/lib/launch';
import {z} from 'zod';
import {authClient,requireAdmin,service} from '@/lib/supabase';
import {boundedBody,limit,paymentsEnabled,razor,sameOrigin,signature} from '@/lib/security';
import sharp from 'sharp';
import {trackingId,trackingToken} from '@/lib/tracking';
import {reconcileOrder,recoveryBatch} from '@/lib/reconcile';
import {createHash,timingSafeEqual} from 'node:crypto';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=60;
const reply=(data:unknown,status=200)=>NextResponse.json(data,{status,headers:{'Cache-Control':'no-store'}});
const uuid=z.string().uuid();
const contentSchema=z.object({kind:z.enum(['collection','journal','look','banner','brand']),
  slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100),title:z.string().trim().min(1).max(150),
  body:z.string().max(15000),image_path:z.string().max(300).regex(/^(?:\/(?:assets|images)\/[a-zA-Z0-9_./-]+|content\/[a-f0-9-]+\.(?:jpg|png))$/).nullable(),
  product_ids:z.array(uuid).max(24),published:z.boolean(),starts_at:z.string().datetime().nullable()});
const customer=z.object({name:z.string().trim().min(2).max(100),phone:z.string().regex(/^[+0-9 ()-]{10,20}$/),
  email:z.union([z.string().email().max(254),z.literal('')]).optional(),address:z.string().trim().min(5).max(300),
  city:z.string().trim().min(2).max(100),state:z.string().trim().min(2).max(100),zip:z.string().regex(/^\d{6}$/),notes:z.string().max(500).optional()})
  .transform(x=>({...x,email:x.email?.trim().toLowerCase()}));
const itemsSchema=z.array(z.object({variant_id:uuid,qty:z.number().int().min(1).max(10)})).min(1).max(20)
  .refine(x=>new Set(x.map(i=>i.variant_id)).size===x.length);
const checkout=z.object({key:uuid,customer,method:z.enum(['cod','razorpay']),
  items:itemsSchema,total:z.number().int().positive().max(2147483647)});
const product=z.object({name:z.string().trim().min(1).max(150),slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(150),
  description:z.string().max(10000),category:z.string().trim().min(1).max(100),price_paise:z.number().int().positive().max(100000000),
  compare_at_paise:z.number().int().positive().max(100000000).nullable(),published:z.boolean(),
  badge:z.string().max(30).nullable(),specs:z.record(z.string(),z.unknown()),launch_ready:z.boolean().optional()})
  .refine(x=>!x.compare_at_paise||x.compare_at_paise>x.price_paise);
type Context={params:Promise<{path:string[]}>};
async function handle(req:Request,ctx:Context) {
  const path=(await ctx.params).path.join('/'); const method=req.method;
  try {
    if(path==='internal/recover' && method==='GET') {
      const secret=process.env.CRON_SECRET;
      const supplied=req.headers.get('authorization')||'';
      const hash=(s:string)=>createHash('sha256').update(s).digest();
      if(!secret||secret.length<32||!timingSafeEqual(hash(supplied),hash('Bearer '+secret))) return reply({error:'Unauthorized'},401);
      return reply({results:await recoveryBatch()});
    }
    if(path==='webhook' && method==='POST') {
      const raw=await boundedBody(req,262144);
      if(!paymentsEnabled() || !signature(raw,process.env.RAZORPAY_WEBHOOK_SECRET!,req.headers.get('x-razorpay-signature')||'')) return reply({error:'Invalid signature'},401);
      const event=z.object({event:z.string(),payload:z.object({payment:z.object({entity:z.object({id:z.string().regex(/^pay_[A-Za-z0-9]+$/),order_id:z.string().regex(/^order_[A-Za-z0-9]+$/),amount:z.number().int(),currency:z.literal('INR'),status:z.literal('captured')})})})}).safeParse(JSON.parse(raw.toString()));
      if(!event.success || event.data.event!=='payment.captured') return reply({ignored:true});
      const eventId=req.headers.get('x-razorpay-event-id')||'capture_'+event.data.payload.payment.entity.id;
      if(eventId.length>200) return reply({error:'Invalid event'},400);
      const p=event.data.payload.payment.entity;
      const {error}=await service().rpc('record_captured_payment',{p_provider_order:p.order_id,p_payment:p.id,p_amount:p.amount,p_event:eventId});
      if(error) throw new Error('DATABASE'); return reply({ok:true});
    }
    if(method==='GET' && path==='admin/subscribers') {
      await requireAdmin();
      const page=z.coerce.number().int().min(0).max(100000).parse(new URL(req.url).searchParams.get('page')||0);
      const {data,error,count}=await service().from('marketing_consents').select('id,email,kind,variant_id,consent_at',{count:'exact'})
        .order('consent_at',{ascending:false}).range(page*50,page*50+49);
      if(error) throw new Error('DATABASE');return reply({items:data,count});
    }
    if(method==='GET' && path==='admin/content') {
      await requireAdmin();
      const page=z.coerce.number().int().min(0).max(100000).parse(new URL(req.url).searchParams.get('page')||0);
      const {data,error,count}=await service().from('store_content').select('*',{count:'exact'})
        .order('created_at',{ascending:false}).order('id').range(page*50,page*50+49);
      if(error) throw new Error('DATABASE'); return reply({items:data,count});
    }
    if(method==='GET' && path==='admin/data') {
      await requireAdmin(); const db=service();
      const url=new URL(req.url);
      const q=z.object({tab:z.enum(['Overview','Orders','Products','Images','Inventory','Categories','Settings','Audit','Customers']),
        page:z.coerce.number().int().min(0).max(100000),search:z.string().max(80),status:z.string().max(20)})
        .parse({tab:url.searchParams.get('tab')||'Overview',page:url.searchParams.get('page')||0,
          search:url.searchParams.get('search')||'',status:url.searchParams.get('status')||''});
      const start=q.page*50, end=start+49;
      const term=q.search.replace(/[^a-zA-Z0-9 _-]/g,'').trim();
      const data:Record<string,unknown>={products:[],product_variants:[],product_images:[],orders:[],order_items:[],payments:[],store_settings:[],audit_log:[]};
      let count=0;
      if(q.tab==='Customers') {
        const [r,total]=await Promise.all([db.rpc('admin_customer_page',{p_offset:start,p_limit:50,p_term:term}),db.rpc('admin_customer_count',{p_term:term})]);
        if(r.error||total.error)throw new Error('DATABASE');data.customers=r.data;count=Number(total.data)||0;
      } else if(q.tab==='Orders') {
        let query=db.from('orders').select('*,order_items(*),payments(*)',{count:'exact'}).order('created_at',{ascending:false}).order('id').range(start,end);
        if(term) query=query.or('number.ilike.%'+term+'%,customer->>name.ilike.%'+term+'%');
        if(q.status) {if(!['pending','processing','shipped','delivered','cancelled'].includes(q.status)) return reply({error:'Invalid status'},400);query=query.eq('status',q.status);}
        const r=await query; if(r.error) throw new Error('DATABASE');
        data.orders=r.data; count=r.count||0;
        data.order_items=(r.data||[]).flatMap((o:any)=>o.order_items||[]);
        data.payments=(r.data||[]).flatMap((o:any)=>o.payments||[]);
      } else if(q.tab==='Products'||q.tab==='Categories') {
        let query=db.from('products').select('*,product_variants(id,stock,active)',{count:'exact'}).order('name').order('id').range(start,end);
        if(term) query=query.or('name.ilike.%'+term+'%,category.ilike.%'+term+'%');
        const r=await query; if(r.error) throw new Error('DATABASE');data.products=r.data;count=r.count||0;
      } else if(q.tab==='Images') {
        const r=await db.from('product_images').select('*,products(id,name)',{count:'exact'}).order('id').range(start,end);
        if(r.error) throw new Error('DATABASE');data.product_images=r.data;count=r.count||0;
      } else if(q.tab==='Inventory') {
        const r=await db.from('product_variants').select('*,products(id,name)',{count:'exact'}).order('id').range(start,end);
        if(r.error) throw new Error('DATABASE');data.product_variants=r.data;count=r.count||0;
      } else if(q.tab==='Audit') {
        const r=await db.from('audit_log').select('*',{count:'exact'}).order('id',{ascending:false}).range(start,end);
        if(r.error) throw new Error('DATABASE');data.audit_log=r.data;count=r.count||0;
      } else if(q.tab==='Settings') {
        const r=await db.from('store_settings').select('*').eq('id',1);
        if(r.error) throw new Error('DATABASE');data.store_settings=r.data;
      } else {
        const [p,o,pending,low]=await Promise.all([db.from('products').select('id',{count:'exact',head:true}),db.from('orders').select('id',{count:'exact',head:true}),db.from('orders').select('id',{count:'exact',head:true}).eq('status','pending'),db.from('product_variants').select('id',{count:'exact',head:true}).eq('active',true).lte('stock',5)]);
        if(p.error||o.error||pending.error||low.error) throw new Error('DATABASE');data.summary={products:p.count,orders:o.count,pending:pending.count,low:low.count};
      }
      return reply({...data,count});
    }
    if(method==='GET' && path==='admin/product-options') {
      await requireAdmin(); const url=new URL(req.url);
      const term=(url.searchParams.get('search')||'').replace(/[^a-zA-Z0-9 _-]/g,'').slice(0,80);
      let query=service().from('products').select('id,name').order('name').order('id').limit(50);
      if(term) query=query.ilike('name','%'+term+'%');
      const r=await query; if(r.error) throw new Error('DATABASE');return reply(r.data);
    }
    if(method==='GET' && path==='payment-config') return reply({enabled:paymentsEnabled(),test:!process.env.RAZORPAY_KEY_ID?.startsWith('rzp_live_')});
    if(method==='GET' && path==='account/orders') {
      const auth=await authClient();const {data,error}=await auth.auth.getUser();
      if(error||!data.user?.email||!data.user.email_confirmed_at)return reply({error:'Sign in with a confirmed email'},401);
      const url=new URL(req.url);const page=z.coerce.number().int().min(0).max(100000).parse(url.searchParams.get('page')||0);
      const {data:orders,error:dbError,count}=await service().from('orders')
        .select('id,number,status,payment_status,payment_method,total_paise,created_at,order_items(name,variant_label,qty)',{count:'exact'})
        .eq('customer->>email',data.user.email.toLowerCase()).order('created_at',{ascending:false}).range(page*20,page*20+19);
      if(dbError)throw new Error('DATABASE');return reply({orders,count,page});
    }
    if(method==='GET') return reply({error:'Not found'},404);
    if(!sameOrigin(req)) return reply({error:'Invalid origin'},403);
    if(['login','checkout','verify-payment','quote','track'].includes(path)) {
      if(!await limit(req,path,path==='login'?8:30)) return reply({error:'Try again later'},429);
    }
    const raw=await boundedBody(req,['admin/upload','admin/content-image'].includes(path)?4300000:32768);
    const body=raw.length?JSON.parse(raw.toString()):{};
    if(path==='marketing' && method==='POST') {
      const x=z.object({email:z.string().trim().email().max(254),consent:z.literal(true),
        kind:z.enum(['newsletter','restock']),variant_id:uuid.optional()}).parse(body);
      if(x.kind==='restock') {
        if(!x.variant_id) return reply({error:'Select a variant'},400);
        const {data,error}=await service().from('product_variants').select('id,stock,active,products!inner(published)')
          .eq('id',x.variant_id).eq('active',true).eq('products.published',true).maybeSingle();
        if(error||!data||data.stock>0) return reply({error:'Variant is unavailable for alerts'},409);
      }
      const {error}=await service().from('marketing_consents').insert({email:x.email.toLowerCase(),kind:x.kind,
        variant_id:x.kind==='restock'?x.variant_id:null});
      if(error&&error.code!=='23505') throw new Error('DATABASE');
      return reply({ok:true});
    }
    if(path==='quote' && method==='POST') {
      if(!(await launchSettings()).open)return reply({error:'The store is coming soon'},409);
      const items=itemsSchema.parse(body.items); const db=service();
      const [{data:variants,error},{data:settings,error:se}]=await Promise.all([
        db.from('product_variants').select('id,stock,active,products!inner(price_paise,published)').in('id',items.map(i=>i.variant_id)),
        db.from('store_settings').select('shipping_paise').eq('id',1).single()
      ]);
      if(error||se||!settings) throw new Error('DATABASE');
      let subtotal=0;
      for(const item of items) {
        const v=variants?.find(v=>v.id===item.variant_id);
        const p=v?.products as unknown as {price_paise:number;published:boolean}|undefined;
        if(!v||!v.active||v.stock<item.qty||!p?.published) return reply({error:'An item is unavailable'},409);
        subtotal+=p.price_paise*item.qty;
      }
      const total=subtotal+settings.shipping_paise;
      if(total>2147483647) return reply({error:'Order total is too large'},400);
      return reply({subtotal,shipping:settings.shipping_paise,total});
    }
    if(path==='track' && method==='POST') {
      const {token}=z.object({token:z.string().max(120)}).parse(body);
      const track=trackingId(token); if(!track) return reply({error:'Invalid tracking link'},404);
      const {data,error}=await service().from('orders').select('number,status,payment_status,payment_method,total_paise,created_at,order_items(name,variant_label,qty)').eq('id',track.id).eq('tracking_version',track.version).maybeSingle();
      if(error) throw new Error('DATABASE');
      if(!data) return reply({error:'Invalid tracking link'},404);
      return reply(data);
    }
    if(path==='login' && method==='POST') {
      const {email,password}=z.object({email:z.string().email().max(254),password:z.string().min(1).max(256)}).parse(body);
      const client=await authClient(); const {error}=await client.auth.signInWithPassword({email,password});
      if(error) return reply({error:'Invalid credentials'},401);
      try {await requireAdmin();} catch {await client.auth.signOut(); return reply({error:'Access denied'},403);}
      return reply({ok:true});
    }
    if(path==='logout' && method==='POST') {await (await authClient()).auth.signOut(); return reply({ok:true});}
    if(path==='checkout' && method==='POST') {
      if(!(await launchSettings()).open)return reply({error:'The store is coming soon'},409);
      const x=checkout.parse(body);
      // Check configuration before reserving stock.
      trackingToken('configuration-check');
      if(x.method==='razorpay'&&!paymentsEnabled()) return reply({error:'Online payments are unavailable'},503);
      const db=service();
      const {data:result,error}=await db.rpc('create_order_confirmed',{p_key:x.key,p_customer:x.customer,p_items:x.items,p_method:x.method,p_total:x.total}).single();
      if(error) return reply({error:'Unable to place order. Check availability and try again.'},409);
      const o=result as unknown as {id:string;number:string;payment_method:string;total_paise:number;status:string};
      if(o.status==='cancelled') return reply({error:'This order was cancelled. Start a new checkout.'},409);
      if(o.payment_method!==x.method) return reply({error:'Checkout key already used'},409);
      const token=trackingToken(o.id);
      if(x.method==='cod') return reply({number:o.number,method:'cod',token});
      const existing=await db.from('payments').select('provider_order_id').eq('order_id',o.id).maybeSingle();
      if(existing.error) throw new Error('DATABASE');
      if(existing.data) return reply({number:o.number,method:'razorpay',token,providerOrder:existing.data.provider_order_id,amount:o.total_paise,keyId:process.env.RAZORPAY_KEY_ID});
      const claim=await db.rpc('claim_payment_order',{p_id:o.id});
      if(claim.error||!claim.data) return reply({error:'Payment setup is in progress. Contact support if this persists.'},409);
      const rp=await razor('orders',{amount:o.total_paise,currency:'INR',receipt:o.number});
      if(!/^order_[A-Za-z0-9]+$/.test(rp.id)||rp.receipt!==o.number||rp.amount!==o.total_paise||rp.currency!=='INR') throw new Error('PROVIDER');
      const saved=await db.rpc('attach_provider_order',{p_id:o.id,p_provider:rp.id,p_amount:o.total_paise});
      if(saved.error||!saved.data) throw new Error('DATABASE');
      return reply({number:o.number,method:'razorpay',token,providerOrder:rp.id,amount:o.total_paise,keyId:process.env.RAZORPAY_KEY_ID});
    }
    if(path==='verify-payment' && method==='POST') {
      const x=z.object({order:z.string().regex(/^order_[A-Za-z0-9]+$/),payment:z.string().regex(/^pay_[A-Za-z0-9]+$/),signature:z.string()}).parse(body);
      const db=service(); const {data:p}=await db.from('payments').select('amount_paise').eq('provider_order_id',x.order).maybeSingle();
      if(!p || !paymentsEnabled() || !signature(x.order+'|'+x.payment,process.env.RAZORPAY_KEY_SECRET!,x.signature)) return reply({error:'Invalid payment'},400);
      const payment=await razor('payments/'+x.payment);
      if(payment.order_id!==x.order||payment.amount!==p.amount_paise||payment.currency!=='INR'||payment.status!=='captured') return reply({error:'Payment awaiting capture'},409);
      const {error}=await db.rpc('record_captured_payment',{p_provider_order:x.order,p_payment:x.payment,p_amount:payment.amount,p_event:null});
      if(error) throw new Error('DATABASE'); return reply({ok:true});
    }
    if(path.startsWith('admin/')) {
      const {user}=await requireAdmin(); const db=service();
      const audit=async (action:string,table_name:string,row_id:string)=>{const {error}=await db.from('audit_log').insert({actor:user.id,action,table_name,row_id}); if(error) throw new Error('DATABASE');};
      if(path==='admin/content' && method==='POST') {
        const x=z.object({id:uuid.optional(),remove:z.boolean().optional()}).passthrough().parse(body);
        if(x.remove&&x.id) {const r=await db.from('store_content').delete().eq('id',x.id);if(r.error) throw new Error('DATABASE');}
        else {
          const fields=contentSchema.parse(body);
          const r=x.id?await db.from('store_content').update(fields).eq('id',x.id):await db.from('store_content').insert(fields);
          if(r.error) return reply({error:'Content could not be saved. Check the slug and product IDs.'},409);
        }
        await audit(x.remove?'delete':'save','store_content',x.id||'new');return reply({ok:true});
      }
      if(path==='admin/content-image' && method==='POST') {
        const {base64}=z.object({base64:z.string().max(4200000)}).parse(body);
        const bytes=Buffer.from(base64,'base64');
        if(bytes.length>3000000) return reply({error:'Image too large'},400);
        let clean:Buffer;
        try {clean=await sharp(bytes,{limitInputPixels:16000000,failOn:'error'}).jpeg({quality:90}).toBuffer();}
        catch {return reply({error:'Invalid image'},400);}
        if(clean.length>3000000) return reply({error:'Image too large'},400);
        const key='content/'+crypto.randomUUID()+'.jpg';
        const r=await db.storage.from('product-images').upload(key,clean,{contentType:'image/jpeg'});
        if(r.error) throw new Error('STORAGE');return reply({path:key});
      }
      if(path==='admin/reconcile' && method==='POST') {
        const x=z.object({id:uuid,providerOrder:z.string().regex(/^order_[A-Za-z0-9]+$/).optional()}).parse(body);
        const result=await reconcileOrder(x.id,x.providerOrder);
        await audit('reconcile_'+result.state,'orders',x.id);return reply(result);
      }
      if(path==='admin/revoke-tracking' && method==='POST') {
        const {id}=z.object({id:uuid}).parse(body);
        const r=await db.rpc('revoke_order_tracking',{p_id:id});
        if(r.error||!r.data) throw new Error('DATABASE');
        await audit('revoke_tracking','orders',id);return reply({token:trackingToken(id,Number(r.data))});
      }
      if(path==='admin/product' && method==='POST') {
        const x=z.object({id:uuid.optional(),data:product}).parse(body);
        const q=x.id?db.from('products').update({...x.data,updated_at:new Date().toISOString()}).eq('id',x.id):db.from('products').insert(x.data);
        const {data,error}=await q.select('id').single(); if(error) return reply({error:'Product could not be saved'},409);
        await audit(x.id?'update':'insert','products',data.id); return reply(data);
      }
      if(path==='admin/product-delete' && method==='POST') {
        const {id}=z.object({id:uuid}).parse(body);
        const r=await db.rpc('delete_unused_product',{p_id:id});
        if(r.error) return reply({error:'Product cannot be deleted. Archive products with order history.'},409);
        const paths=(r.data as string[]).filter(p=>!p.startsWith('/'));
        if(paths.length) await db.storage.from('product-images').remove(paths);
        await audit('delete','products',id);return reply({ok:true});
      }
      if(path==='admin/variant' && method==='POST') {
        const x=z.object({id:uuid.optional(),product_id:uuid,label:z.string().min(1).max(100),stock:z.number().int().min(0).max(1000000),active:z.boolean(),
          size:z.string().max(40).nullable().optional(),colour:z.string().max(60).nullable().optional()}).parse(body);
        const {id,...fields}=x; const q=id?db.from('product_variants').update(fields).eq('id',id).eq('product_id',x.product_id):db.from('product_variants').insert(fields);
        const {data,error}=await q.select('id').single(); if(error) return reply({error:'Variant could not be saved'},409);
        await audit('save','product_variants',data.id); return reply(data);
      }
      if(path==='admin/upload' && method==='POST') {
        const x=z.object({product_id:uuid,base64:z.string().max(4200000)}).parse(body);
        const bytes=Buffer.from(x.base64,'base64');
        const ext=bytes.subarray(0,3).equals(Buffer.from([255,216,255]))?'jpg':bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?'png':null;
        if(!ext||bytes.length>3000000) return reply({error:'Use a JPEG or PNG under 3 MB'},400);
        let clean:Buffer;
        try {
          const image=sharp(bytes,{limitInputPixels:16000000,failOn:'error'});
          clean=await (ext==='jpg'?image.jpeg({quality:90}):image.png()).toBuffer();
        } catch { return reply({error:'Invalid image'},400); }
        if(clean.length>3000000) return reply({error:'Processed image is too large'},400);
        const key=x.product_id+'/'+crypto.randomUUID()+'.'+ext;
        const {error}=await db.storage.from('product-images').upload(key,clean,{contentType:ext==='jpg'?'image/jpeg':'image/png'});
        if(error) throw new Error('STORAGE');
        const r=await db.from('product_images').insert({product_id:x.product_id,path:key,position:Date.now()%2147483647});
        if(r.error) {await db.storage.from('product-images').remove([key]); throw new Error('DATABASE');}
        await audit('upload','product_images',x.product_id); return reply({ok:true});
      }
      if(path==='admin/image' && method==='POST') {
        const x=z.object({id:uuid,position:z.number().int().min(0).max(2147483647).optional(),remove:z.boolean().optional()}).parse(body);
        const {data:image,error}=await db.from('product_images').select('id,path').eq('id',x.id).single();
        if(error||!image) return reply({error:'Image not found'},404);
        if(x.remove) {
          const r=await db.from('product_images').delete().eq('id',x.id);
          if(r.error) throw new Error('DATABASE');
          if(!image.path.startsWith('/')) await db.storage.from('product-images').remove([image.path]);
        } else {
          if(x.position===undefined) return reply({error:'Position required'},400);
          const r=await db.from('product_images').update({position:x.position}).eq('id',x.id);
          if(r.error) throw new Error('DATABASE');
        }
        await audit(x.remove?'delete':'reorder','product_images',x.id); return reply({ok:true});
      }
      if(path==='admin/order' && method==='POST') {
        const x=z.object({id:uuid,status:z.enum(['processing','shipped','delivered','cancelled'])}).parse(body);
        if(x.status==='cancelled') {
          const {data,error}=await db.rpc('cancel_unpaid_order',{p_id:x.id});
          if(error||!data) return reply({error:'Order cannot be cancelled safely'},409);
        } else {
          const {data:o,error}=await db.from('orders').select('*').eq('id',x.id).single();
          const next:Record<string,string>={pending:'processing',processing:'shipped',shipped:'delivered'};
          if(error||next[o.status]!==x.status||(o.payment_method==='razorpay'&&o.payment_status!=='paid')) return reply({error:'Invalid transition'},409);
          const r=await db.from('orders').update({status:x.status}).eq('id',x.id).eq('status',o.status);
          if(r.error) throw new Error('DATABASE');
        }
        await audit('status_'+x.status,'orders',x.id); return reply({ok:true});
      }
      if(path==='admin/settings' && method==='POST') {
        const x=z.object({shipping_paise:z.number().int().min(0).max(10000000),data:z.object({store_name:z.string().min(1).max(100),launch_open:z.boolean().optional(),shipping_ready:z.boolean().optional(),payment_ready:z.boolean().optional(),launch_date:z.string().max(10).nullable().optional(),instagram:z.string().regex(/^https:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9._]+\/?$/).optional()})}).parse(body);
        const {data:previous}=await db.from('store_settings').select('data').eq('id',1).single();
        const {error}=await db.from('store_settings').update({...x,data:{...previous?.data,...x.data}}).eq('id',1); if(error) throw new Error('DATABASE');
        await audit('update','store_settings','1'); return reply({ok:true});
      }
      if(path==='admin/category' && method==='POST') {
        const x=z.object({from:z.string().min(1).max(100),to:z.string().min(1).max(100)}).parse(body);
        const {error}=await db.from('products').update({category:x.to}).eq('category',x.from);
        if(error) throw new Error('DATABASE'); await audit('rename','products',x.from); return reply({ok:true});
      }
    }
    return reply({error:'Not found'},404);
  } catch(e) {
    if(e instanceof z.ZodError || e instanceof SyntaxError) return reply({error:'Invalid request'},400);
    const msg=e instanceof Error?e.message:'';
    if(msg==='UNAUTHORIZED') return reply({error:'Sign in required'},401);
    if(msg==='FORBIDDEN') return reply({error:'Access denied'},403);
    if(msg==='TOO_LARGE') return reply({error:'Request too large'},413);
    return reply({error:'Service unavailable'},503);
  }
}
export const GET=handle;
export const POST=handle;
