import 'server-only';
import {configured,service} from './supabase';
import seed from '@/data/products.json';
import type {Product} from './types';
import {launchSettings} from './launch';

const fields='id,legacy_id,slug,name,description,specs,price_paise,compare_at_paise,category,badge,published,product_images(path,position),product_variants(id,label,stock,active,size,colour)';
export const pageSize=24;
export function previewProducts():Product[] {
  return seed.map(p=>({
    id:p.id,legacy_id:p.id,slug:p.id,name:p.name,description:p.description,
    specs:p.specs,price_paise:p.price*100,compare_at_paise:p.oldPrice?p.oldPrice*100:null,
    category:p.category,badge:p.badge,published:true,
    images:p.images.map(s=>s.replace(/^\./,'')),
    variants:[{id:p.id,label:'Default',stock:0,active:true}],
  }));
}
function normalize(p:any):Product {
  const {id,legacy_id,slug,name,description,specs,price_paise,compare_at_paise,category,badge,published}=p;
  return {id,legacy_id,slug,name,description,specs,price_paise,compare_at_paise,category,badge,published,
    images:(p.product_images||[]).sort((a:{position:number},b:{position:number})=>a.position-b.position)
    .map((i:{path:string})=>i.path.startsWith('/')?i.path:process.env.NEXT_PUBLIC_SUPABASE_URL+'/storage/v1/object/public/product-images/'+i.path),
    variants:(p.product_variants||[]).filter((v:{active:boolean})=>v.active)};
}
export async function listCatalogue(search:string,category:string,page:number,sort='newest',options?:{categories?:string[];newSince?:string}) {
  if(!(await launchSettings()).open)return {products:[] as Product[],count:0,categories:[] as string[]};
  if(options?.categories?.length===0)return {products:[] as Product[],count:0,categories:[] as string[]};
  if(!configured()) {
    const all:Product[]=[];
    const filtered=all.filter(p=>(!category||p.category===category)&&(p.name+' '+p.category).toLowerCase().includes(search.toLowerCase()));
    if(sort==='price-asc'||sort==='price-desc') filtered.sort((a,b)=>(a.price_paise-b.price_paise)*(sort==='price-asc'?1:-1));
    return {products:filtered.slice(page*pageSize,(page+1)*pageSize),count:filtered.length,categories:[...new Set(all.map(p=>p.category))].sort()};
  }
  const db=service();
  let query=db.from('products').select(fields,{count:'exact'}).eq('published',true).eq('launch_ready',true);
  query=sort==='price-asc'||sort==='price-desc'?query.order('price_paise',{ascending:sort==='price-asc'}):query.order('created_at',{ascending:false});
  query=query.order('id').range(page*pageSize,(page+1)*pageSize-1);
  // Keep PostgREST filter syntax out of user input.
  const term=search.replace(/[^\p{L}\p{N} -]/gu,' ').trim();
  if(term) query=query.or('name.ilike.%'+term+'%,category.ilike.%'+term+'%');
  if(category) query=query.eq('category',category);
  if(options?.categories) query=query.in('category',options.categories);
  if(options?.newSince) query=query.gte('created_at',options.newSince);
  const [rows,cats]=await Promise.all([query,db.rpc('published_categories')]);
  if(rows.error||cats.error) throw new Error('Catalogue unavailable');
  return {products:(rows.data||[]).map(normalize),count:rows.count||0,categories:(cats.data||[]) as string[]};
}
export async function catalogueCategories():Promise<string[]> {
  if(!(await launchSettings()).open||!configured())return [];
  const {data,error}=await service().rpc('published_categories');
  if(error)throw new Error('Catalogue unavailable');
  return (data||[]) as string[];
}
export async function productsByIds(ids:string[]):Promise<Product[]> {
  if(!(await launchSettings()).open||!ids.length)return [];
  const {data,error}=await service().from('products').select(fields).eq('published',true).eq('launch_ready',true).in('id',ids);
  if(error) throw new Error('Catalogue unavailable');
  return (data||[]).map(normalize).sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id));
}
export async function getProduct(value:string,legacy=false):Promise<Product|undefined> {
  if(!(await launchSettings()).open) return undefined;
  const {data,error}=await service().from('products').select(fields).eq('published',true).eq('launch_ready',true)
    .eq(legacy?'legacy_id':'slug',value).maybeSingle();
  if(error) throw new Error('Catalogue unavailable');
  return data?normalize(data):undefined;
}
export async function relatedProducts(p:Product):Promise<Product[]> {
  if(!configured()) return [];
  const {data,error}=await service().from('products').select(fields).eq('published',true).eq('launch_ready',true)
    .eq('category',p.category).neq('id',p.id).order('created_at',{ascending:false}).limit(4);
  if(error) throw new Error('Catalogue unavailable');
  return (data||[]).map(normalize);
}
